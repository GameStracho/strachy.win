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
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from helpers import import_helpers

PUBLIC_GAMES_DIR = import_helpers.PUBLIC_GAMES_DIR
CONTENT_GAMES_DIR = import_helpers.CONTENT_GAMES_DIR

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


def disable_service_worker_fallback(init_script: str) -> str:
    service_worker = re.compile(
        r"""((?:"serviceWorker"|'serviceWorker'|serviceWorker)\s*:\s*)true\b"""
    )
    return service_worker.sub(r"\1false", init_script, count=1)


def patch_status_element_selectors(init_script: str) -> str:
    selectors = {
        "status": "data-game-status",
        "status-progress": "data-game-progress",
        "status-notice": "data-game-notice",
    }
    for element_id, data_attribute in selectors.items():
        pattern = re.compile(
            rf"""document\.getElementById\(\s*(['"]){re.escape(element_id)}\1\s*\)"""
        )
        init_script, count = pattern.subn(
            f"document.querySelector('[{data_attribute}]')", init_script
        )
        if count == 0:
            raise ValueError(
                f"Could not find the Godot '{element_id}' status element reference."
            )
    return init_script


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


def scope_init_script(init_script: str) -> str:
    return f"(function () {{\n{init_script}\n}})();\n"


def import_export(
    export_html: Path,
    name: str,
    game_id: int,
    slug: str,
    width: int,
    height: int,
    public_games_dir: Path = PUBLIC_GAMES_DIR,
    content_games_dir: Path = CONTENT_GAMES_DIR,
    variant: str = "desktop",
) -> dict[str, object]:
    variant = import_helpers.validate_build_variant(variant)
    slug = import_helpers.validate_game_inputs(name, game_id, slug, width, height)

    export_html = export_html.resolve()
    if not export_html.is_file() or export_html.suffix.lower() != ".html":
        raise ValueError(f"Godot export HTML does not exist: '{export_html}'.")

    parser = GodotExportParser()
    parser.feed(export_html.read_text(encoding="utf-8"))
    if not parser.init_script:
        raise ValueError("Could not find the Godot Engine initialization script in the HTML.")

    engine_script, runtime_assets = find_engine_script(export_html, parser)
    init_script = patch_canvas_resize_policy(parser.init_script)
    init_script = disable_service_worker_fallback(init_script)
    init_script = patch_status_element_selectors(init_script)
    init_script = patch_executable_path(
        init_script, slug, f"{variant}/{engine_script.stem}"
    )
    init_script = scope_init_script(init_script)

    game_assets_dir = public_games_dir / slug / variant
    game_assets_dir.mkdir(parents=True, exist_ok=True)
    files_to_copy = [engine_script, *runtime_assets]
    for source in files_to_copy:
        shutil.copy2(source, game_assets_dir / source.name)

    init_js_path = game_assets_dir / "init.js"
    init_js_path.write_text(init_script, encoding="utf-8")
    engine_js = f"{variant}/{engine_script.name}"
    init_js = f"{variant}/init.js"
    build_data = {
        "engineJs": engine_js,
        "initJs": init_js,
        "viewportWidth": width,
        "viewportHeight": height,
    }

    content_games_dir.mkdir(parents=True, exist_ok=True)
    json_path = content_games_dir / f"{slug}.json"
    json_created = import_helpers.save_game_json(
        json_path,
        import_helpers.default_game_data(
            name.strip(),
            game_id,
            "Godot",
            variant,
            build_data,
        ),
        {"engine": "Godot", "webBuilds": {variant: build_data}},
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
        name = import_helpers.prompt_required("Game name")

        build_path_text = import_helpers.prompt("Path to Godot web build directory or .html file")
        if not build_path_text:
            raise ValueError("Path to Godot web build is required.")
        build_path = Path(build_path_text).expanduser().resolve()

        variant = import_helpers.prompt_build_variant()
        game_id, slug, width, height = import_helpers.prompt_game_details(name)
        export_html = find_export_html(build_path)
        result = import_export(
            export_html, name, game_id, slug, width, height, variant=variant
        )
    except (OSError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print()
    print(f"Imported Godot {variant} build: {result['engine_js']}")
    print(f"Copied runtime files to public/games/{slug}/{variant}/:")
    for filename in result["files"]:
        print(f"  {filename}")
    print(f"  {variant}/init.js")

    if result["json_created"]:
        print(f"Created {result['json_path']}")
        print("Edit its genre, players, descriptions, controls, platforms, and other game details.")
    else:
        print(f"Updated runtime file references and preserved game metadata: {result['json_path']}")
    return 0


if __name__ == "__main__":
    main()
