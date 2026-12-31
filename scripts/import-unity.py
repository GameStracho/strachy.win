#!/usr/bin/env python3
"""Import a Unity Web - Desktop build into the site's games collection.

Usage:
    python3 scripts/import-unity.py
"""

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
            f"No Unity .loader.js file was found in '{build_dir}'. "
            "Pass the root of a Unity Web - Desktop build."
        )
    if len(loaders) > 1:
        paths = "\n".join(f"  {path}" for path in loaders)
        raise ValueError(f"More than one Unity loader was found:\n{paths}")
    return loaders[0]


def find_runtime_assets(loader_script: Path) -> dict[str, Path]:
    loader_name = loader_script.name
    base_name = loader_name[: -len(".loader.js")]
    assets: dict[str, Path] = {}

    for asset_type, suffixes in ASSET_SUFFIXES.items():
        matches = [
            path
            for path in loader_script.parent.iterdir()
            if path.is_file()
            and any(
                path.name.casefold() == f"{base_name}{suffix}".casefold()
                for suffix in suffixes
            )
        ]
        if not matches:
            expected = ", ".join(f"{base_name}{suffix}" for suffix in suffixes)
            raise ValueError(
                f"Could not find the Unity {asset_type} asset for '{loader_name}'. "
                f"Expected one of: {expected}"
            )
        if len(matches) > 1:
            names = "\n".join(f"  {path.name}" for path in matches)
            raise ValueError(
                f"More than one Unity {asset_type} asset matches '{loader_name}':\n{names}"
            )
        assets[asset_type] = matches[0]

    return assets


def find_build_html(build_dir: Path, loader_script: Path) -> str:
    html_files = sorted(
        (
            path
            for path in build_dir.rglob("*")
            if path.is_file() and path.suffix.casefold() == ".html"
        ),
        key=lambda path: path.as_posix().casefold(),
    )
    loader_relative = loader_script.relative_to(build_dir).as_posix()
    matching_html: list[str] = []
    for html_path in html_files:
        text = html_path.read_text(encoding="utf-8")
        if loader_relative in text or loader_script.name in text:
            matching_html.append(text)

    if len(matching_html) == 1:
        return matching_html[0]
    if len(matching_html) > 1:
        raise ValueError("More than one HTML file references the Unity loader.")

    root_index = build_dir / "index.html"
    if root_index.is_file():
        return root_index.read_text(encoding="utf-8")
    if len(html_files) == 1:
        return html_files[0].read_text(encoding="utf-8")
    return ""


def config_string(html: str, key: str, default: str) -> str:
    pattern = re.compile(
        rf"""["']?{re.escape(key)}["']?\s*:\s*(["'])(.*?)\1""",
        re.DOTALL,
    )
    match = pattern.search(html)
    return match.group(2).strip() if match else default


def safe_relative_path(value: str, default: str) -> str:
    normalized = value.replace("\\", "/").strip()
    path = Path(normalized)
    if (
        not normalized
        or path.is_absolute()
        or ".." in path.parts
        or re.match(r"^[A-Za-z][A-Za-z0-9+.-]*:", normalized)
    ):
        return default
    return path.as_posix()


def import_build(
    build_dir: Path,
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

    build_dir = find_build_directory(build_dir)
    loader_script = find_loader_script(build_dir)
    assets = find_runtime_assets(loader_script)
    html = find_build_html(build_dir, loader_script)

    engine_js = f"{variant}/{loader_script.relative_to(build_dir).as_posix()}"
    data_file = f"{variant}/{assets['data'].relative_to(build_dir).as_posix()}"
    framework_file = f"{variant}/{assets['framework'].relative_to(build_dir).as_posix()}"
    wasm_file = f"{variant}/{assets['wasm'].relative_to(build_dir).as_posix()}"
    streaming_assets_path = safe_relative_path(
        config_string(html, "streamingAssetsUrl", "StreamingAssets"),
        "StreamingAssets",
    )
    streaming_assets_dir = f"{variant}/{streaming_assets_path}"
    unity_config = {
        "dataFile": data_file,
        "frameworkFile": framework_file,
        "wasmFile": wasm_file,
        "streamingAssetsDir": streaming_assets_dir,
        "companyName": config_string(html, "companyName", "DefaultCompany"),
        "productName": config_string(html, "productName", name.strip()),
        "productVersion": config_string(html, "productVersion", "1.0"),
    }
    build_data = {
        "engineJs": engine_js,
        "unityConfig": unity_config,
        "viewportWidth": width,
        "viewportHeight": height,
    }

    game_assets_dir = public_games_dir / slug / variant
    game_assets_dir.mkdir(parents=True, exist_ok=True)
    files_to_copy = [loader_script, *assets.values()]
    for source in files_to_copy:
        relative_path = source.relative_to(build_dir)
        destination = game_assets_dir / relative_path
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)

    streaming_source = build_dir / streaming_assets_path
    copied_streaming_assets = False
    if streaming_source.is_dir():
        streaming_destination = game_assets_dir / streaming_assets_path
        shutil.copytree(streaming_source, streaming_destination, dirs_exist_ok=True)
        copied_streaming_assets = True

    content_games_dir.mkdir(parents=True, exist_ok=True)
    json_path = content_games_dir / f"{slug}.json"
    json_created = import_helpers.save_game_json(
        json_path,
        import_helpers.default_game_data(
            name.strip(),
            game_id,
            "Unity",
            variant,
            build_data,
        ),
        {"engine": "Unity", "webBuilds": {variant: build_data}},
    )

    return {
        "engine_js": engine_js,
        "files": [path.relative_to(build_dir).as_posix() for path in files_to_copy],
        "json_created": json_created,
        "json_path": json_path,
        "streaming_assets_copied": copied_streaming_assets,
        "unity_config": unity_config,
    }


def main() -> int:
    print("=" * 60)
    print("  import-unity.py — Unity Web build importer")
    print("=" * 60)
    print()

    try:
        name = import_helpers.prompt_required("Game name")

        build_path_text = import_helpers.prompt("Path to Unity Web build directory")
        if not build_path_text:
            raise ValueError("Unity build directory is required.")
        build_dir = find_build_directory(Path(build_path_text).expanduser().resolve())

        variant = import_helpers.prompt_build_variant()
        game_id, slug, width, height = import_helpers.prompt_game_details(name)
        result = import_build(
            build_dir, name, game_id, slug, width, height, variant=variant
        )
    except (OSError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print()
    print(f"Imported Unity {variant} build: {result['engine_js']}")
    print(f"Copied runtime files to public/games/{slug}/{variant}/:")
    for filename in result["files"]:
        print(f"  {filename}")
    if result["streaming_assets_copied"]:
        streaming_assets_dir = result["unity_config"]["streamingAssetsDir"]
        print(f"  {streaming_assets_dir.removeprefix(f'{variant}/')}/")

    if result["json_created"]:
        print(f"Created {result['json_path']}")
        print("Edit its genre, players, descriptions, controls, platforms, and other game details.")
    else:
        print(f"Updated Unity runtime references and preserved game metadata: {result['json_path']}")
    return 0


if __name__ == "__main__":
    main()
