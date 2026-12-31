#!/usr/bin/env python3
"""Import a Unity Web build (iframe mode) into the Astro games collection.

Usage:
    python3 scripts/import-unity.py
"""

from __future__ import annotations

import re
import shutil
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from helpers import import_helpers

PUBLIC_GAMES_DIR = import_helpers.PUBLIC_GAMES_DIR
CONTENT_GAMES_DIR = import_helpers.CONTENT_GAMES_DIR

ASSET_SUFFIXES = {
    "data": (".data", ".data.br", ".data.gz", ".data.unityweb"),
    "framework": (
        ".framework.js",
        ".framework.js.br",
        ".framework.js.gz",
        ".framework.js.unityweb",
    ),
    "wasm": (".wasm", ".wasm.br", ".wasm.gz", ".wasm.unityweb"),
}
IFRAME_CSS = """
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #000;
}
#unity-container,
#unity-container.unity-desktop,
#unity-container.unity-mobile {
  position: relative !important;
  left: 0 !important;
  top: 0 !important;
  width: 100% !important;
  height: 100% !important;
  transform: none !important;
}
#unity-fullscreen-container {
  width: 100% !important;
  height: 100% !important;
}
#unity-canvas,
canvas {
  display: block;
  width: 100% !important;
  height: 100% !important;
  max-width: 100% !important;
  max-height: 100% !important;
  object-fit: contain;
}
#unity-footer {
  display: none !important;
}
"""


def find_build_directory(build_path: Path) -> Path:
    if not build_path.is_dir():
        raise ValueError(f"Unity build directory does not exist: '{build_path}'.")
    return build_path.resolve()


def find_loader_script(build_dir: Path) -> Path:
    loaders = sorted(
        (
            path
            for path in build_dir.rglob("*")
            if path.is_file() and path.name.casefold().endswith(".loader.js")
        ),
        key=lambda path: path.as_posix().casefold(),
    )
    if not loaders:
        raise ValueError(
            f"No Unity .loader.js file found in '{build_dir}'. Pass the root Unity Web build folder."
        )
    if len(loaders) > 1:
        paths = "\n".join(f"  {path}" for path in loaders)
        raise ValueError(f"More than one Unity loader found:\n{paths}")
    return loaders[0]


def find_runtime_assets(loader_script: Path) -> dict[str, Path]:
    base_name = loader_script.name[: -len(".loader.js")]
    assets: dict[str, Path] = {}
    for asset_type, suffixes in ASSET_SUFFIXES.items():
        matches = [
            path
            for path in loader_script.parent.iterdir()
            if path.is_file()
            and any(path.name.casefold() == f"{base_name}{suffix}".casefold() for suffix in suffixes)
        ]
        if not matches:
            expected = ", ".join(f"{base_name}{suffix}" for suffix in suffixes)
            raise ValueError(
                f"Could not find Unity {asset_type} asset for '{loader_script.name}'. "
                f"Expected one of: {expected}"
            )
        if len(matches) > 1:
            names = "\n".join(f"  {path.name}" for path in matches)
            raise ValueError(
                f"More than one Unity {asset_type} asset matches '{loader_script.name}':\n{names}"
            )
        assets[asset_type] = matches[0]
    return assets


def find_build_html_path(build_dir: Path, loader_script: Path) -> Path:
    html_files = sorted(
        (
            path
            for path in build_dir.rglob("*")
            if path.is_file() and path.suffix.casefold() == ".html"
        ),
        key=lambda path: path.as_posix().casefold(),
    )
    loader_relative = loader_script.relative_to(build_dir).as_posix()
    matching = [
        path
        for path in html_files
        if loader_relative in (text := path.read_text(encoding="utf-8")) or loader_script.name in text
    ]
    if len(matching) == 1:
        return matching[0]
    if len(matching) > 1:
        raise ValueError("More than one HTML file references the Unity loader.")

    root_index = build_dir / "index.html"
    if root_index.is_file():
        return root_index
    if len(html_files) == 1:
        return html_files[0]
    raise ValueError(f"No entry .html file found in '{build_dir}'.")


def safe_streaming_assets_rel(html: str) -> str:
    match = re.search(
        r"""["']?streamingAssetsUrl["']?\s*[:=]\s*["']([^"']+)["']""",
        html,
    )
    raw = (match.group(1) if match else "StreamingAssets").replace("\\", "/").strip()
    path = Path(raw)
    if not raw or path.is_absolute() or ".." in path.parts or re.match(r"^[A-Za-z][A-Za-z0-9+.-]*:", raw):
        return "StreamingAssets"
    return path.as_posix()


def patch_unity_config(html: str) -> str:
    uncommented = re.compile(
        r"^(\s*matchWebGLToCanvasSize\s*:\s*)(true|false)",
        re.MULTILINE,
    )
    if uncommented.search(html):
        return uncommented.sub(r"\g<1>false", html, count=1)

    config_start = re.compile(r"((?:var|let|const)\s+config\s*=\s*\{)")
    patched, count = config_start.subn(
        r"\1\n        matchWebGLToCanvasSize: false,",
        html,
        count=1,
    )
    if count:
        return patched

    inline_cfg = re.compile(r"(createUnityInstance\s*\([^,]+,\s*\{)")
    return inline_cfg.sub(r"\1\n        matchWebGLToCanvasSize: false,", html, count=1)


def patch_canvas_dimensions(html: str, width: int, height: int) -> str:
    def replace_attrs(match: re.Match[str]) -> str:
        tag = match.group(0)
        tag = re.sub(r'\swidth\s*=\s*(?:"[^"]*"|\'[^\']*\'|\d+)', "", tag, flags=re.IGNORECASE)
        tag = re.sub(r'\sheight\s*=\s*(?:"[^"]*"|\'[^\']*\'|\d+)', "", tag, flags=re.IGNORECASE)
        return f'{tag[:-1]} width="{width}" height="{height}">'

    return re.sub(r"<canvas\b[^>]*>", replace_attrs, html, count=1, flags=re.IGNORECASE)


def import_build(
    build_dir: Path,
    name: str,
    game_id: int,
    slug: str,
    width: int,
    height: int,
    variant: str = "desktop",
) -> dict[str, object]:
    variant = import_helpers.validate_build_variant(variant)
    slug = import_helpers.validate_game_inputs(name, game_id, slug, width, height)

    build_dir = find_build_directory(build_dir)
    loader_script = find_loader_script(build_dir)
    assets = find_runtime_assets(loader_script)
    html_path = find_build_html_path(build_dir, loader_script)
    raw_html = html_path.read_text(encoding="utf-8")

    needs_encoding_headers = any(
        path.name.casefold().endswith((".br", ".gz")) for path in assets.values()
    )
    uses_unityweb = any(
        path.name.casefold().endswith(".unityweb") for path in assets.values()
    )

    game_assets_dir = PUBLIC_GAMES_DIR / slug / variant
    import_helpers.reset_variant_dir(game_assets_dir, PUBLIC_GAMES_DIR)

    copied_items: list[str] = []
    for source in [loader_script, *assets.values()]:
        rel = source.relative_to(build_dir)
        destination = game_assets_dir / rel
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)
        copied_items.append(rel.as_posix())

    streaming_rel = safe_streaming_assets_rel(raw_html)
    streaming_source = build_dir / streaming_rel
    if streaming_source.is_dir():
        shutil.copytree(streaming_source, game_assets_dir / streaming_rel, dirs_exist_ok=True)
        copied_items.append(f"{streaming_rel}/")

    template_data_source = build_dir / "TemplateData"
    if "TemplateData" in raw_html and template_data_source.is_dir():
        shutil.copytree(template_data_source, game_assets_dir / "TemplateData", dirs_exist_ok=True)
        copied_items.append("TemplateData/")

    patched_html = patch_canvas_dimensions(raw_html, width, height)
    patched_html = patch_unity_config(patched_html)
    patched_html = import_helpers.inject_iframe_styles(patched_html, IFRAME_CSS)
    html_rel = html_path.relative_to(build_dir)
    html_dest = game_assets_dir / html_rel
    html_dest.parent.mkdir(parents=True, exist_ok=True)
    html_dest.write_text(patched_html, encoding="utf-8")
    copied_items.append(html_rel.as_posix())

    entry_html = f"{variant}/{html_rel.as_posix()}"
    build_data = {
        "entryHtml": entry_html,
        "viewportWidth": width,
        "viewportHeight": height,
    }
    json_path = CONTENT_GAMES_DIR / f"{slug}.json"
    json_created = import_helpers.save_game_json(
        json_path,
        import_helpers.default_game_data(name.strip(), game_id, "Unity", variant, build_data),
        "Unity",
        variant,
        build_data,
    )

    return {
        "entry_html": entry_html,
        "files": copied_items,
        "json_created": json_created,
        "json_path": json_path,
        "needs_encoding_headers": needs_encoding_headers,
        "uses_unityweb": uses_unityweb,
    }


def main() -> int:
    print("=" * 60)
    print("  import-unity.py — Unity Web build importer (iframe)")
    print("=" * 60)
    print()

    try:
        name = import_helpers.prompt_required("Game name")
        build_path_text = import_helpers.prompt_required("Path to Unity Web build directory")
        variant = import_helpers.prompt_build_variant()
        game_id, slug, width, height = import_helpers.prompt_game_details(name)
        result = import_build(
            Path(build_path_text).expanduser().resolve(),
            name,
            game_id,
            slug,
            width,
            height,
            variant=variant,
        )
    except (OSError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print()
    print(f"Imported Unity {variant} build: {result['entry_html']}")
    print(f"Copied files to public/games/{slug}/{variant}/:")
    for item in result["files"]:
        print(f"  {item}")

    if result["needs_encoding_headers"]:
        print()
        print(
            "WARNING: Pre-compressed .br/.gz files detected without Decompression Fallback. "
            "Your server must send matching Content-Encoding and Content-Type headers. "
            "Recommended: enable Decompression Fallback in Unity (.unityweb)."
        )
    elif result["uses_unityweb"]:
        print()
        print("OK: .unityweb files detected (Decompression Fallback handles decompression in-browser).")

    print()
    if result["json_created"]:
        print(f"Created {result['json_path']}")
        print("Edit its genre, players, descriptions, controls, platforms, and release date.")
    else:
        print(f"Updated build entry and preserved metadata: {result['json_path']}")
    return 0


if __name__ == "__main__":
    main()