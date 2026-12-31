"""Shared prompts, validation, paths, and JSON handling for game importers."""

import json
import re
from pathlib import Path
from typing import Optional

SCRIPT_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = SCRIPT_DIR.parent
PUBLIC_GAMES_DIR = PROJECT_ROOT / "public" / "games"
CONTENT_GAMES_DIR = PROJECT_ROOT / "src" / "content" / "games"


def prompt(label: str, default: Optional[str] = None) -> str:
    hint = f" [{default}]" if default is not None else ""
    value = input(f"{label}{hint}: ").strip()
    return value if value else (default or "")


def prompt_required(label: str) -> str:
    value = prompt(label)
    if not value:
        raise ValueError(f"{label} is required.")
    return value


def slugify(text: str) -> str:
    slug = re.sub(r"[^\w-]+", "-", text.lower().strip())
    return re.sub(r"[-_]+", "-", slug).strip("-")


def validate_slug(slug: str) -> str:
    normalized = slugify(slug)
    if not normalized or normalized in {".", ".."}:
        raise ValueError("The game slug must contain at least one letter or number.")
    return normalized


def validate_build_variant(variant: str) -> str:
    normalized = variant.strip().lower()
    if normalized not in {"desktop", "mobile"}:
        raise ValueError("Build variant must be 'desktop' or 'mobile'.")
    return normalized


def prompt_build_variant() -> str:
    return validate_build_variant(prompt("Build variant (desktop/mobile)", default="desktop"))


def parse_resolution(value: str) -> tuple[int, int]:
    match = re.fullmatch(r"\s*(\d+)\s*[xX×]\s*(\d+)\s*", value)
    if not match:
        raise ValueError("Resolution must use WIDTHxHEIGHT, for example 1920x1080.")

    width, height = (int(part) for part in match.groups())
    if width < 1 or height < 1:
        raise ValueError("Resolution width and height must be positive integers.")
    return width, height


def validate_game_inputs(
    name: str,
    game_id: int,
    slug: str,
    width: int,
    height: int,
) -> str:
    normalized_slug = validate_slug(slug)
    if not name.strip():
        raise ValueError("Game name is required.")
    if game_id < 1:
        raise ValueError("Game ID must be a positive integer.")
    if width < 1 or height < 1:
        raise ValueError("Resolution width and height must be positive integers.")
    return normalized_slug


def prompt_game_details(name: str) -> tuple[int, str, int, int]:
    game_id_text = prompt("Game ID (positive integer)")
    try:
        game_id = int(game_id_text)
    except ValueError as error:
        raise ValueError("Game ID must be a positive integer.") from error
    if game_id < 1:
        raise ValueError("Game ID must be a positive integer.")

    slug = validate_slug(prompt("URL slug", default=slugify(name)))
    width, height = parse_resolution(prompt("Resolution", default="1920x1080"))
    return game_id, slug, width, height


def default_game_data(
    name: str,
    game_id: int,
    engine: str,
    variant: str,
    build_data: dict[str, object],
) -> dict[str, object]:
    game_data: dict[str, object] = {
        "name": name,
        "engine": engine,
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
        "webBuilds": {validate_build_variant(variant): build_data},
    }
    return game_data


def save_game_json(
    json_path: Path,
    default_data: dict[str, object],
    runtime_updates: dict[str, object],
) -> bool:
    if json_path.exists() and not json_path.is_file():
        raise ValueError(f"Game JSON path exists but is not a file: '{json_path}'.")

    try:
        with json_path.open("x", encoding="utf-8") as game_json:
            json.dump(default_data, game_json, indent=2, ensure_ascii=False)
            game_json.write("\n")
        return True
    except FileExistsError:
        try:
            game_data = json.loads(json_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as error:
            raise ValueError(f"Existing game JSON is not valid JSON: '{json_path}'.") from error
        if not isinstance(game_data, dict):
            raise ValueError(f"Existing game JSON must contain an object: '{json_path}'.")

        updates = runtime_updates.copy()
        engine_update = updates.get("engine")
        if engine_update is not None and game_data.get("engine") not in (
            None,
            engine_update,
        ):
            raise ValueError(
                f"Cannot import a {engine_update} build into a game already using "
                f"{game_data['engine']}."
            )
        builds_update = updates.pop("webBuilds", None)
        if builds_update is not None:
            if not isinstance(builds_update, dict):
                raise ValueError("Runtime update 'webBuilds' must be an object.")
            builds = game_data.setdefault("webBuilds", {})
            if not isinstance(builds, dict):
                raise ValueError("Existing game JSON 'webBuilds' must be an object.")
            builds.update(builds_update)
            game_data["webBuilds"] = builds
        game_data.update(updates)
        json_path.write_text(
            json.dumps(game_data, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8",
        )
        return False
