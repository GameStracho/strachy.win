#!/usr/bin/env python3
"""Import a Godot web export (iframe mode) into the Astro games collection.

Usage:
    python3 scripts/import-godot.py
"""

from __future__ import annotations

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
    ".side.wasm",
}
SIDECAR_SUFFIXES = (
    ".audio.position.worklet.js",
    ".audio.worklet.js",
    ".worker.js",
    ".service.worker.js",
)
IFRAME_CSS = """
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #000;
}
#canvas {
  display: block;
}
"""


class GodotExportParser(HTMLParser):
    """Collect local script, asset links, and inline script text."""

    def __init__(self) -> None:
        super().__init__()
        self.script_sources: list[str] = []
        self.asset_refs: list[str] = []
        self.inline_scripts: list[str] = []
        self._in_inline_script = False
        self._buffer: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, Optional[str]]]) -> None:
        attr_map = dict(attrs)
        if tag == "script":
            src = attr_map.get("src")
            if src:
                self.script_sources.append(src)
            else:
                self._in_inline_script = True
                self._buffer = []
        elif tag == "link" and attr_map.get("href"):
            self.asset_refs.append(attr_map["href"])  # type: ignore[arg-type]
        elif tag == "img" and attr_map.get("src"):
            self.asset_refs.append(attr_map["src"])  # type: ignore[arg-type]

    def handle_endtag(self, tag: str) -> None:
        if tag == "script" and self._in_inline_script:
            self.inline_scripts.append("".join(self._buffer))
            self._in_inline_script = False
            self._buffer = []

    def handle_data(self, data: str) -> None:
        if self._in_inline_script:
            self._buffer.append(data)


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


def local_file_path(export_html: Path, reference: str) -> Optional[Path]:
    parsed = urlsplit(reference)
    if parsed.scheme or parsed.netloc or not parsed.path:
        return None
    rel = Path(unquote(parsed.path))
    if rel.is_absolute():
        return None

    export_dir = export_html.parent.resolve()
    resolved = (export_dir / rel).resolve()
    try:
        resolved.relative_to(export_dir)
    except ValueError:
        return None
    return resolved if resolved.is_file() else None


def matching_runtime_suffix(filename: str, engine_basename: str) -> Optional[str]:
    lower = filename.casefold()
    return next(
        (suffix for suffix in RUNTIME_SUFFIXES if lower == f"{engine_basename}{suffix}".casefold()),
        None,
    )


def runtime_assets_for(engine_script: Path) -> list[Path]:
    stem = engine_script.stem
    assets = [
        path
        for path in engine_script.parent.iterdir()
        if path.is_file() and matching_runtime_suffix(path.name, stem)
    ]
    suffixes = {matching_runtime_suffix(path.name, stem) for path in assets}
    if not WASM_SUFFIXES.intersection(suffixes):
        raise ValueError(f"No matching .wasm file found for '{engine_script.name}'.")
    if ".pck" not in suffixes:
        raise ValueError(f"No matching .pck file found for '{engine_script.name}'.")
    return sorted(assets, key=lambda path: path.name.casefold())


def find_engine_script(export_html: Path, parser: GodotExportParser) -> tuple[Path, list[Path]]:
    candidates: dict[Path, list[Path]] = {}
    for source in parser.script_sources:
        script_path = local_file_path(export_html, source)
        if script_path is None or script_path.suffix.lower() != ".js":
            continue
        if script_path.name.casefold().endswith(SIDECAR_SUFFIXES):
            continue
        try:
            candidates[script_path] = runtime_assets_for(script_path)
        except ValueError:
            continue

    if not candidates:
        raise ValueError(
            "Could not identify the Godot engine script (.js with matching .wasm and .pck)."
        )
    if len(candidates) > 1:
        names = "\n".join(f"  {path}" for path in candidates)
        raise ValueError(f"More than one Godot engine script found:\n{names}")

    engine_script = next(iter(candidates))
    return engine_script, candidates[engine_script]


def disable_service_worker(html: str) -> str:
    html = re.sub(
        r'((?:"serviceWorker"|\'serviceWorker\'|serviceWorker)\s*:\s*)(["\'])[^"\']*\2',
        r'\1""',
        html,
    )
    html = re.sub(
        r'((?:"serviceWorker"|\'serviceWorker\'|serviceWorker)\s*:\s*)true\b',
        r"\1false",
        html,
    )
    return html


def import_export(
    export_html: Path,
    name: str,
    game_id: int,
    slug: str,
    width: int,
    height: int,
    variant: str = "desktop",
) -> dict[str, object]:
    variant = import_helpers.validate_build_variant(variant)
    slug = import_helpers.validate_game_inputs(name, game_id, slug, width, height)

    export_html = export_html.resolve()
    export_dir = export_html.parent
    raw_html = export_html.read_text(encoding="utf-8")

    parser = GodotExportParser()
    parser.feed(raw_html)
    engine_script, runtime_assets = find_engine_script(export_html, parser)

    # Přidej případné lokální PNG/SVG ikony a splash obrázky odkazované z HTML.
    extra_assets: list[Path] = []
    for ref in parser.asset_refs:
        asset_path = local_file_path(export_html, ref)
        if asset_path and asset_path.suffix.lower() in {".png", ".svg", ".webp"}:
            extra_assets.append(asset_path)

    files_to_copy = sorted(
        set([engine_script, *runtime_assets, *extra_assets]),
        key=lambda path: path.as_posix().casefold(),
    )

    inline_js = "\n".join(parser.inline_scripts)
    uses_threads = (
        any(path.name.casefold().endswith((".threads.wasm", ".worker.js")) for path in files_to_copy)
        or bool(re.search(r"GODOT_THREADS_ENABLED\s*=\s*true", inline_js))
    )
    fixed_canvas_policy = bool(
        re.search(r'["\']?canvasResizePolicy["\']?\s*:\s*0\b', raw_html)
    )

    patched_html = disable_service_worker(raw_html)
    patched_html = import_helpers.inject_iframe_styles(patched_html, IFRAME_CSS)

    game_assets_dir = PUBLIC_GAMES_DIR / slug / variant
    import_helpers.reset_variant_dir(game_assets_dir, PUBLIC_GAMES_DIR)

    copied_rel_paths: list[str] = []
    for source in files_to_copy:
        rel = source.relative_to(export_dir)
        destination = game_assets_dir / rel
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)
        copied_rel_paths.append(rel.as_posix())

    (game_assets_dir / "index.html").write_text(patched_html, encoding="utf-8")
    copied_rel_paths.append("index.html")

    entry_html = f"{variant}/index.html"
    build_data = {
        "entryHtml": entry_html,
        "viewportWidth": width,
        "viewportHeight": height,
    }
    json_path = CONTENT_GAMES_DIR / slug + ".json"
    json_created = import_helpers.save_game_json(
        json_path,
        import_helpers.default_game_data(name.strip(), game_id, "Godot", variant, build_data),
        "Godot",
        variant,
        build_data,
    )

    return {
        "entry_html": entry_html,
        "files": copied_rel_paths,
        "json_created": json_created,
        "json_path": json_path,
        "uses_threads": uses_threads,
        "fixed_canvas_policy": fixed_canvas_policy,
    }


def main() -> int:
    print("=" * 60)
    print("  import-godot.py — Godot web export importer (iframe)")
    print("=" * 60)
    print()

    try:
        name = import_helpers.prompt_required("Game name")
        build_path_text = import_helpers.prompt_required(
            "Path to Godot web build directory or .html file"
        )
        variant = import_helpers.prompt_build_variant()
        game_id, slug, width, height = import_helpers.prompt_game_details(name)
        export_html = find_export_html(Path(build_path_text).expanduser().resolve())
        result = import_export(export_html, name, game_id, slug, width, height, variant=variant)
    except (OSError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print()
    print(f"Imported Godot {variant} build: {result['entry_html']}")
    print(f"Copied files to public/games/{slug}/{variant}/:")
    for rel_path in result["files"]:
        print(f"  {rel_path}")

    if result["uses_threads"]:
        print()
        print(
            "WARNING: Threaded Godot build detected (.threads.wasm / .worker.js). "
            "It requires COOP/COEP headers on both /games/* and the parent page. "
            "Re-export with Thread Support OFF for hassle-free hosting."
        )
    if result["fixed_canvas_policy"]:
        print()
        print(
            "NOTE: Export uses canvasResizePolicy: 0 (none). For best iframe scaling "
            "and fullscreen support, switch Canvas Resize Policy to Adaptive (2) in Godot."
        )

    print()
    if result["json_created"]:
        print(f"Created {result['json_path']}")
        print("Edit its genre, players, descriptions, controls, platforms, and release date.")
    else:
        print(f"Updated build entry and preserved metadata: {result['json_path']}")
    return 0


if __name__ == "__main__":
    main()