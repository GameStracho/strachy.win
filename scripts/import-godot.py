#!/usr/bin/env python3
"""Import a Godot web export into the site's games collection.

Usage:
    python3 scripts/import-godot.py
"""

import json
import re
import shutil
import sys
from html.parser import HTMLParser
from pathlib import Path
from typing import Optional
from urllib.parse import unquote, urlsplit

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
PUBLIC_GAMES_DIR = PROJECT_ROOT / "public" / "games"
CONTENT_GAMES_DIR = PROJECT_ROOT / "src" / "content" / "games"

WASM_SUFFIXES = {
    ".wasm",
    ".wasm32.nothreads.wasm",
    ".wasm32.threads.wasm",
}
RUNTIME_SUFFIXES = WASM_SUFFIXES | {
    ".pck",
    ".audio.worklet.js",
    ".audio.position.worklet.js",
    ".worker.js",
}


class GodotExportParser(HTMLParser):
    """Read external scripts and the inline Godot engine initialization."""

    def __init__(self) -> None:
        super().__init__()
        self.script_sources: list[str] = []
        self.init_script = ""
        self._in_inline_script = False
        self._inline_buffer: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, Optional[str]]]) -> None:
        if tag != "script":
            return

        src = dict(attrs).get("src")
        if src:
            self.script_sources.append(src)
        else:
            self._in_inline_script = True
            self._inline_buffer = []

    def handle_endtag(self, tag: str) -> None:
        if tag != "script" or not self._in_inline_script:
            return

        block = "".join(self._inline_buffer).strip()
        if "new Engine" in block and "startGame" in block:
            self.init_script = block
        self._in_inline_script = False
        self._inline_buffer = []

    def handle_data(self, data: str) -> None:
        if self._in_inline_script:
            self._inline_buffer.append(data)


def prompt(label: str, default: Optional[str] = None) -> str:
    hint = f" [{default}]" if default is not None else ""
    value = input(f"{label}{hint}: ").strip()
    return value if value else (default or "")


def slugify(text: str) -> str:
    slug = re.sub(r"[^\w-]+", "-", text.lower().strip())
    return re.sub(r"[-_]+", "-", slug).strip("-")


def validate_slug(slug: str) -> str:
    normalized = slugify(slug)
    if not normalized or normalized in {".", ".."}:
        raise ValueError("The game slug must contain at least one letter or number.")
    return normalized


def parse_resolution(value: str) -> tuple[int, int]:
    match = re.fullmatch(r"\s*(\d+)\s*[xX×]\s*(\d+)\s*", value)
    if not match:
        raise ValueError("Resolution must use WIDTHxHEIGHT, for example 1920x1080.")

    width, height = (int(part) for part in match.groups())
    if width < 1 or height < 1:
        raise ValueError("Resolution width and height must be positive integers.")
    return width, height


def find_export_html(build_path: Path) -> Path:
    if build_path.is_file():
        if build_path.suffix.lower() != ".html":
            raise ValueError(f"Expected a Godot .html export, got '{build_path.name}'.")
        return build_path
    if not build_path.is_dir():
        raise ValueError(f"Web build path does not exist: '{build_path}'.")

    html_files = sorted(
        path for path in build_path.rglob("*") if path.is_file() and path.suffix.lower() == ".html"
    )
    if not html_files:
        raise ValueError(f"No .html export was found in '{build_path}'.")
    if len(html_files) > 1:
        paths = "\n".join(f"  {path}" for path in html_files)
        raise ValueError(
            "More than one .html file was found. Pass the Godot export HTML file directly:\n"
            f"{paths}"
        )
    return html_files[0]


def local_script_path(export_html: Path, source: str) -> Optional[Path]:
    parsed = urlsplit(source)
    if parsed.scheme or parsed.netloc or not parsed.path:
        return None

    relative_path = Path(unquote(parsed.path))
    if relative_path.is_absolute():
        return None

    export_dir = export_html.parent.resolve()
    script_path = (export_dir / relative_path).resolve()
    try:
        script_path.relative_to(export_dir)
    except ValueError:
        return None
    return script_path if script_path.is_file() else None


def matching_runtime_suffix(filename: str, engine_basename: str) -> Optional[str]:
    filename_lower = filename.casefold()
    return next(
        (
            suffix
            for suffix in RUNTIME_SUFFIXES
            if filename_lower == f"{engine_basename}{suffix}".casefold()
        ),
        None,
    )


def runtime_assets_for(engine_script: Path) -> list[Path]:
    engine_basename = engine_script.stem
    assets = [
        path
        for path in engine_script.parent.iterdir()
        if path.is_file() and matching_runtime_suffix(path.name, engine_basename)
    ]
    suffixes = {matching_runtime_suffix(path.name, engine_basename) for path in assets}

    if not WASM_SUFFIXES.intersection(suffixes):
        raise ValueError(f"No matching WebAssembly file was found for '{engine_script.name}'.")
    if ".pck" not in suffixes:
        raise ValueError(f"No matching Godot resource pack was found for '{engine_script.name}'.")
    return sorted(assets, key=lambda path: path.name.casefold())


def find_engine_script(export_html: Path, parser: GodotExportParser) -> tuple[Path, list[Path]]:
    candidates: dict[Path, list[Path]] = {}
    sidecar_suffixes = (".audio.position.worklet.js", ".audio.worklet.js", ".worker.js")

    for source in parser.script_sources:
        script_path = local_script_path(export_html, source)
        if script_path is None or script_path.suffix.lower() != ".js":
            continue
        if script_path.name.casefold().endswith(sidecar_suffixes):
            continue

        try:
            candidates[script_path] = runtime_assets_for(script_path)
        except ValueError:
            continue

    if not candidates:
        raise ValueError(
            "Could not identify the Godot engine script. The HTML must reference a local .js "
            "file with matching .wasm and .pck files."
        )
    if len(candidates) > 1:
        names = "\n".join(f"  {path}" for path in candidates)
        raise ValueError(f"More than one Godot engine script was found:\n{names}")

    engine_script = next(iter(candidates))
    return engine_script, candidates[engine_script]


def patch_canvas_resize_policy(init_script: str) -> str:
    policy = re.compile(r'(["\']canvasResizePolicy["\']\s*:\s*)\d+')
    if policy.search(init_script):
        return policy.sub(r"\g<1>0", init_script)

    start_game = re.compile(r"(engine\.startGame\s*\(\s*\{)")
    patched, count = start_game.subn(r'\1"canvasResizePolicy": 0, ', init_script, count=1)
    if count != 1:
        raise ValueError("Could not find engine.startGame() in the Godot initialization script.")
    return patched


def patch_executable_path(init_script: str, slug: str, executable: str) -> str:
    executable_key = re.compile(
        r'(["\']executable["\']\s*:\s*)(["\'])[^"\']*\2'
    )
    path = f"/games/{slug}/{executable}"
    patched, count = executable_key.subn(
        lambda match: f"{match.group(1)}{json.dumps(path)}", init_script, count=1
    )
    if count != 1:
        raise ValueError("Could not find the Godot executable setting in the initialization script.")
    return patched


def default_game_data(
    name: str,
    game_id: int,
    engine_js: str,
    width: int,
    height: int,
) -> dict[str, object]:
    return {
        "name": name,
        "engine": "Godot",
        "number": game_id,
        "icon": "/images/games/game.svg",
        "en": {
            "genre": "Genre to be set",
            "description": "Add an English description.",
            "controls": ["Add controls here."],
        },
        "cs": {
            "genre": "Žánr není nastaven",
            "description": "Doplňte český popis.",
            "controls": ["Doplňte ovládání."],
        },
        "players": {"min": 1, "max": 1},
        "platforms": ["Web"],
        "engineJs": engine_js,
        "initJs": "init.js",
        "viewportWidth": width,
        "viewportHeight": height,
    }


def import_export(
    export_html: Path,
    name: str,
    game_id: int,
    slug: str,
    width: int,
    height: int,
    public_games_dir: Path = PUBLIC_GAMES_DIR,
    content_games_dir: Path = CONTENT_GAMES_DIR,
) -> dict[str, object]:
    slug = validate_slug(slug)
    if not name.strip():
        raise ValueError("Game name is required.")
    if game_id < 1:
        raise ValueError("Game ID must be a positive integer.")
    if width < 1 or height < 1:
        raise ValueError("Resolution width and height must be positive integers.")

    export_html = export_html.resolve()
    if not export_html.is_file() or export_html.suffix.lower() != ".html":
        raise ValueError(f"Godot export HTML does not exist: '{export_html}'.")

    parser = GodotExportParser()
    parser.feed(export_html.read_text(encoding="utf-8"))
    if not parser.init_script:
        raise ValueError("Could not find the Godot Engine initialization script in the HTML.")

    engine_script, runtime_assets = find_engine_script(export_html, parser)
    engine_js = engine_script.name
    init_script = patch_canvas_resize_policy(parser.init_script)
    init_script = patch_executable_path(init_script, slug, engine_script.stem)

    game_assets_dir = public_games_dir / slug
    game_assets_dir.mkdir(parents=True, exist_ok=True)
    files_to_copy = [engine_script, *runtime_assets]
    for source in files_to_copy:
        shutil.copy2(source, game_assets_dir / source.name)

    init_js_path = game_assets_dir / "init.js"
    init_js_path.write_text(init_script, encoding="utf-8")

    content_games_dir.mkdir(parents=True, exist_ok=True)
    json_path = content_games_dir / f"{slug}.json"
    json_created = False
    if json_path.exists() and not json_path.is_file():
        raise ValueError(f"Game JSON path exists but is not a file: '{json_path}'.")
    try:
        with json_path.open("x", encoding="utf-8") as game_json:
            json.dump(
                default_game_data(name.strip(), game_id, engine_js, width, height),
                game_json,
                indent=2,
                ensure_ascii=False,
            )
            game_json.write("\n")
        json_created = True
    except FileExistsError:
        try:
            game_data = json.loads(json_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as error:
            raise ValueError(f"Existing game JSON is not valid JSON: '{json_path}'.") from error
        if not isinstance(game_data, dict):
            raise ValueError(f"Existing game JSON must contain an object: '{json_path}'.")

        game_data["engineJs"] = engine_js
        game_data["initJs"] = "init.js"
        json_path.write_text(
            json.dumps(game_data, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8",
        )

    return {
        "engine_js": engine_js,
        "files": [path.name for path in files_to_copy],
        "init_js": init_js_path,
        "json_created": json_created,
        "json_path": json_path,
    }


def main() -> int:
    print("=" * 60)
    print("  import-godot.py — Godot web export importer")
    print("=" * 60)
    print()

    try:
        name = prompt("Game name")
        if not name:
            raise ValueError("Game name is required.")

        build_path_text = prompt("Path to Godot web build directory or .html file")
        if not build_path_text:
            raise ValueError("Path to Godot web build is required.")
        build_path = Path(build_path_text).expanduser().resolve()

        game_id_text = prompt("Game ID (positive integer)")
        try:
            game_id = int(game_id_text)
        except ValueError as error:
            raise ValueError("Game ID must be a positive integer.") from error
        if game_id < 1:
            raise ValueError("Game ID must be a positive integer.")

        slug = validate_slug(prompt("URL slug", default=slugify(name)))
        width, height = parse_resolution(prompt("Resolution", default="1920x1080"))
        export_html = find_export_html(build_path)
        result = import_export(export_html, name, game_id, slug, width, height)
    except (OSError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print()
    print(f"Imported Godot engine: {result['engine_js']}")
    print(f"Copied runtime files to public/games/{slug}/:")
    for filename in result["files"]:
        print(f"  {filename}")
    print(f"  init.js")

    if result["json_created"]:
        print(f"Created {result['json_path']}")
        print("Edit its genre, players, descriptions, controls, platforms, and other game details.")
    else:
        print(f"Updated runtime file references and preserved game metadata: {result['json_path']}")
    return 0


if __name__ == "__main__":
    main()
