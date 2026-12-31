"""Shared helpers for game web build import scripts."""

from __future__ import annotations

import json
import re
import shutil
import unicodedata
from datetime import date
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
PUBLIC_GAMES_DIR = ROOT_DIR / "public" / "games"
CONTENT_GAMES_DIR = ROOT_DIR / "src" / "content" / "games"

SLUG_PATTERN = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
VALID_VARIANTS = ("desktop", "mobile")


def prompt(label: str, default: str | None = None) -> str:
    suffix = f" [{default}]" if default is not None else ""
    value = input(f"{label}{suffix}: ").strip()
    return value if value else (default or "")


def prompt_required(label: str) -> str:
    value = prompt(label)
    if not value:
        raise ValueError(f"{label} is required.")
    return value


def prompt_positive_int(label: str, default: int | None = None) -> int:
    raw = prompt(label, str(default) if default is not None else None)
    if not raw.isdigit() or int(raw) <= 0:
        raise ValueError(f"{label} must be a positive integer.")
    return int(raw)


def slugify(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text)
    ascii_text = normalized.encode("ascii", "ignore").decode("ascii").lower()
    return re.sub(r"[^a-z0-9]+", "-", ascii_text).strip("-")


def prompt_build_variant() -> str:
    raw = prompt("Build variant (desktop/mobile)", "desktop").lower()
    return validate_build_variant(raw)


def prompt_game_details(name: str) -> tuple[int, str, int, int]:
    game_id = prompt_positive_int("Game ID (number)")
    default_slug = slugify(name) or "game"
    slug = prompt("Slug", default_slug).lower()
    width = prompt_positive_int("Viewport width", 1920)
    height = prompt_positive_int("Viewport height", 1080)
    slug = validate_game_inputs(name, game_id, slug, width, height)
    return game_id, slug, width, height


def validate_build_variant(variant: str) -> str:
    normalized = variant.strip().lower()
    if normalized not in VALID_VARIANTS:
        raise ValueError(f"Invalid variant '{variant}'. Expected one of: {', '.join(VALID_VARIANTS)}.")
    return normalized


def validate_game_inputs(name: str, game_id: int, slug: str, width: int, height: int) -> str:
    if not name.strip():
        raise ValueError("Game name is required.")
    if game_id <= 0:
        raise ValueError("Game ID must be a positive integer.")
    normalized_slug = slug.strip().lower()
    if not SLUG_PATTERN.match(normalized_slug):
        raise ValueError(
            f"Invalid slug '{slug}'. Use lowercase letters, digits, and single hyphens."
        )
    if width <= 0 or height <= 0:
        raise ValueError("Viewport width and height must be positive integers.")
    return normalized_slug


def reset_variant_dir(target_dir: Path, public_games_dir: Path = PUBLIC_GAMES_DIR) -> None:
    resolved_root = public_games_dir.resolve()
    resolved_target = target_dir.resolve()
    try:
        resolved_target.relative_to(resolved_root)
    except ValueError as error:
        raise ValueError(f"Refusing to clear directory outside '{resolved_root}'.") from error
    if resolved_target == resolved_root:
        raise ValueError("Refusing to clear the root games directory.")

    if resolved_target.exists():
        shutil.rmtree(resolved_target)
    resolved_target.mkdir(parents=True, exist_ok=True)


def inject_iframe_styles(html: str, css: str) -> str:
    if "data-astro-iframe-patch" in html:
        return html
    style_tag = f"<style data-astro-iframe-patch>\n{css.strip()}\n</style>\n"
    patched, count = re.subn(
        r"</head>",
        lambda match: f"{style_tag}{match.group(0)}",
        html,
        count=1,
        flags=re.IGNORECASE,
    )
    return patched if count else f"{style_tag}{html}"


def default_game_data(
    name: str,
    game_id: int,
    engine: str,
    variant: str,
    build_data: dict[str, object],
) -> dict[str, object]:
    return {
        "name": name,
        "engine": engine,
        "id": game_id,
        "icon": "/images/games/game.svg",
        "en": {
            "genre": "TODO",
            "description": f"TODO description for {name}.",
            "controls": [],
        },
        "cs": {
            "genre": "TODO",
            "description": f"TODO popis pro hru {name}.",
            "controls": [],
        },
        "players": {
            "min": 1,
            "max": 1,
        },
        "platforms": ["Web"],
        "releaseDate": date.today().isoformat(),
        "webBuilds": {
            variant: build_data,
        },
    }


def save_game_json(
    json_path: Path,
    default_data: dict[str, object],
    engine: str,
    variant: str,
    build_data: dict[str, object],
) -> bool:
    json_path.parent.mkdir(parents=True, exist_ok=True)
    if json_path.is_file():
        existing = json.loads(json_path.read_text(encoding="utf-8"))
        if not isinstance(existing, dict):
            raise ValueError(f"Expected JSON object in '{json_path}'.")
        existing["engine"] = engine
        web_builds = existing.get("webBuilds")
        if not isinstance(web_builds, dict):
            web_builds = {}
        web_builds[variant] = build_data
        existing["webBuilds"] = web_builds
        json_path.write_text(
            json.dumps(existing, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        return False

    json_path.write_text(
        json.dumps(default_data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return True
