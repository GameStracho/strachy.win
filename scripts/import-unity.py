#!/usr/bin/env python3
"""Import a Unity Web - Desktop build into the site's games collection.

Usage:
    python3 scripts/import-unity.py
"""

import json
import re
import shutil
import sys
from pathlib import Path
from typing import Optional

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
PUBLIC_GAMES_DIR = PROJECT_ROOT / "public" / "games"
CONTENT_GAMES_DIR = PROJECT_ROOT / "src" / "content" / "games"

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


def default_game_data(
    name: str,
    game_id: int,
    engine_js: str,
    unity_config: dict[str, str],
    width: int,
    height: int,
) -> dict[str, object]:
    return {
        "name": name,
        "engine": "Unity",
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
        "unityConfig": unity_config,
        "viewportWidth": width,
        "viewportHeight": height,
    }


def import_build(
    build_dir: Path,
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

    build_dir = find_build_directory(build_dir)
    loader_script = find_loader_script(build_dir)
    assets = find_runtime_assets(loader_script)
    html = find_build_html(build_dir, loader_script)

    engine_js = loader_script.relative_to(build_dir).as_posix()
    data_file = assets["data"].relative_to(build_dir).as_posix()
    framework_file = assets["framework"].relative_to(build_dir).as_posix()
    wasm_file = assets["wasm"].relative_to(build_dir).as_posix()
    streaming_assets_dir = safe_relative_path(
        config_string(html, "streamingAssetsUrl", "StreamingAssets"),
        "StreamingAssets",
    )
    unity_config = {
        "dataFile": data_file,
        "frameworkFile": framework_file,
        "wasmFile": wasm_file,
        "streamingAssetsDir": streaming_assets_dir,
        "companyName": config_string(html, "companyName", "DefaultCompany"),
        "productName": config_string(html, "productName", name.strip()),
        "productVersion": config_string(html, "productVersion", "1.0"),
    }

    game_assets_dir = public_games_dir / slug
    game_assets_dir.mkdir(parents=True, exist_ok=True)
    files_to_copy = [loader_script, *assets.values()]
    for source in files_to_copy:
        relative_path = source.relative_to(build_dir)
        destination = game_assets_dir / relative_path
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)

    streaming_source = build_dir / streaming_assets_dir
    copied_streaming_assets = False
    if streaming_source.is_dir():
        streaming_destination = game_assets_dir / streaming_assets_dir
        shutil.copytree(streaming_source, streaming_destination, dirs_exist_ok=True)
        copied_streaming_assets = True

    content_games_dir.mkdir(parents=True, exist_ok=True)
    json_path = content_games_dir / f"{slug}.json"
    json_created = False
    if json_path.exists() and not json_path.is_file():
        raise ValueError(f"Game JSON path exists but is not a file: '{json_path}'.")
    try:
        with json_path.open("x", encoding="utf-8") as game_json:
            json.dump(
                default_game_data(name.strip(), game_id, engine_js, unity_config, width, height),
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

        game_data["engine"] = "Unity"
        game_data["engineJs"] = engine_js
        game_data["unityConfig"] = unity_config
        json_path.write_text(
            json.dumps(game_data, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8",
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
    print("  import-unity.py — Unity Web - Desktop build importer")
    print("=" * 60)
    print()

    try:
        name = prompt("Game name")
        if not name:
            raise ValueError("Game name is required.")

        build_path_text = prompt("Path to Unity Web - Desktop build directory")
        if not build_path_text:
            raise ValueError("Unity build directory is required.")
        build_dir = find_build_directory(Path(build_path_text).expanduser().resolve())

        game_id_text = prompt("Game ID (positive integer)")
        try:
            game_id = int(game_id_text)
        except ValueError as error:
            raise ValueError("Game ID must be a positive integer.") from error
        if game_id < 1:
            raise ValueError("Game ID must be a positive integer.")

        slug = validate_slug(prompt("URL slug", default=slugify(name)))
        width, height = parse_resolution(prompt("Resolution", default="1920x1080"))
        result = import_build(build_dir, name, game_id, slug, width, height)
    except (OSError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1

    print()
    print(f"Imported Unity loader: {result['engine_js']}")
    print(f"Copied runtime files to public/games/{slug}/:")
    for filename in result["files"]:
        print(f"  {filename}")
    if result["streaming_assets_copied"]:
        print(f"  {result['unity_config']['streamingAssetsDir']}/")

    if result["json_created"]:
        print(f"Created {result['json_path']}")
        print("Edit its genre, players, descriptions, controls, platforms, and other game details.")
    else:
        print(f"Updated Unity runtime references and preserved game metadata: {result['json_path']}")
    return 0


if __name__ == "__main__":
    main()
