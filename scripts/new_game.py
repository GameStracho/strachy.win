#!/usr/bin/env python3
"""
new_game.py — Generate a game content entry from a Godot HTML5 export.

Usage:
    python3 scripts/new_game.py

The script prompts for all required information interactively, then:
  - Copies game assets to public/games/{slug}/
  - Writes the Engine init script to public/games/{slug}/init.js
  - Creates src/content/games/{slug}.json (Astro content collection entry)
"""

import json
import re
import shutil
import sys
from datetime import date
from html.parser import HTMLParser
from pathlib import Path

# ---------------------------------------------------------------------------
# Paths (relative to the project root, i.e. the parent of this script)
# ---------------------------------------------------------------------------

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
SRC_DIR = PROJECT_ROOT / "src"
PUBLIC_GAMES_DIR = PROJECT_ROOT / "public" / "games"
CONTENT_GAMES_DIR = SRC_DIR / "content" / "games"

# ---------------------------------------------------------------------------
# Godot HTML parser
# ---------------------------------------------------------------------------

class GodotExportParser(HTMLParser):
    """Extract canvas, script src tags, and the Engine init block from a
    Godot HTML5 export's index.html."""

    def __init__(self):
        super().__init__()
        self.script_sources: list[str] = []          # external JS files to load
        self.init_script: str = ""                # inline Engine init block
        self.canvas_attributes: dict[str, str] = {}    # attributes of the <canvas>
        self._in_init_script = False
        self._init_buffer: list[str] = ""

    def handle_starttag(self, tag: str, attrs):
        attribute_dictionary = dict(attrs)

        if tag == "canvas":
            self.canvas_attributes = attribute_dictionary
        elif tag == "script":
            src = attribute_dictionary.get("src", "")

            if src:
                self.script_sources.append(src)
            else:
                # Might be the inline init block; capture in handle_data
                self._in_init_script = True
                self._init_buffer = []

    def handle_endtag(self, tag: str):
        if tag == "script" and self._in_init_script:
            self._in_init_script = False
            block = "".join(self._init_buffer).strip()

            # Pick the block that references the Engine class
            if "Engine" in block and len(block) > len(self.init_script):
                self.init_script = block

            self._init_buffer = []

    def handle_data(self, data: str):
        if self._in_init_script:
            self._init_buffer.append(data)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def slugify(text: str) -> str:
    """Convert a display name to a URL-safe slug."""
    slug = text.lower().strip()
    slug = re.sub(r"[^\w\s-]", "", slug)
    slug = re.sub(r"[\s_]+", "-", slug)
    slug = re.sub(r"-+", "-", slug).strip("-")
    return slug


def prompt(label: str, default: str = "") -> str:
    """Prompt the user for a single-line value."""
    hint = f" [{default}]" if default else ""
    value = input(f"{label}{hint}: ").strip()

    return value if value else default


def prompt_multiline(label: str) -> str:
    """Prompt the user for a multiline value (blank line to finish)."""
    print(f"{label} (blank line to finish):")
    lines = []

    while True:
        line = input()

        if line == "":
            break

        lines.append(line)

    return " ".join(lines).strip()


def prompt_list(label: str) -> list[str]:
    """Prompt the user for a list of items, one per line (blank line to finish)."""
    print(f"{label} (one item per line, blank line to finish):")
    items = []
    
    while True:
        line = input().strip()
    
        if line == "":
            break
    
        items.append(line)
    
    return items


def patch_canvas_resize_policy(init_script: str) -> str:
    """Set canvasResizePolicy to 0 so the canvas keeps a fixed size."""
    patched = re.sub(
        r'"canvasResizePolicy"\s*:\s*\d+',
        '"canvasResizePolicy": 0',
        init_script,
    )

    # If the key was absent altogether, inject it
    if '"canvasResizePolicy"' not in patched:
        patched = re.sub(
            r'(engine\.startGame\s*\(\s*\{)',
            r'\1"canvasResizePolicy": 0, ',
            patched,
        )

    return patched


def patch_executable_path(init_script: str, slug: str) -> str:
    """Replace the bare executable name with its full public path so the
    Godot engine resolves .wasm/.pck assets relative to /games/{slug}/
    rather than relative to the page URL."""
    return re.sub(
        r'"executable"\s*:\s*"([^"]+)"',
        lambda m: f'"executable":"/games/{slug}/{m.group(1)}"',
        init_script,
    )


GAME_ASSET_EXTENSIONS = {
    ".js", ".wasm", ".pck", ".png", ".ico",
    ".audio.worklet.js",  # matched by .js already, listed for clarity
}

def is_game_asset(path: Path) -> bool:
    name = path.name.lower()
    return path.suffix in GAME_ASSET_EXTENSIONS and not name.endswith(".html")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    print("=" * 60)
    print("  new_game.py — Godot web game generator")
    print("=" * 60)
    print()

    # --- Gather inputs -------------------------------------------------------

    export_path_str = prompt("Path to Godot HTML5 export directory")
    if not export_path_str:
        print("Error: export directory path is required.", file=sys.stderr)
        sys.exit(1)

    export_dir = Path(export_path_str).expanduser().resolve()
    if not export_dir.is_dir():
        print(f"Error: '{export_dir}' is not a directory.", file=sys.stderr)
        sys.exit(1)

    godot_html = export_dir / "index.html"
    if not godot_html.exists():
        print(f"Error: no index.html found in '{export_dir}'.", file=sys.stderr)
        sys.exit(1)

    name = prompt("Display name (e.g. Pong)")
    if not name:
        print("Error: display name is required.", file=sys.stderr)
        sys.exit(1)

    game_number_str = prompt("Game number (e.g. 1)")
    game_number = int(game_number_str) if game_number_str.isdigit() else 1

    default_slug = slugify(name)
    slug = prompt("URL slug", default=default_slug)

    genre_en = prompt("Genre (English)")
    genre_cs = prompt("Genre (Czech)")
    if not genre_en or not genre_cs:
        print("Error: genre names in both languages are required.", file=sys.stderr)
        sys.exit(1)

    player_min_str = prompt("Minimum number of players", default="1")
    player_max_str = prompt("Maximum number of players", default=player_min_str)
    try:
        player_min = int(player_min_str)
        player_max = int(player_max_str)
        if player_min < 1 or player_max < player_min:
            raise ValueError
    except ValueError:
        print("Error: player counts must be positive integers and maximum must be >= minimum.", file=sys.stderr)
        sys.exit(1)

    platform_input = prompt("Platforms (comma-separated)", default="Web")
    platforms = [platform.strip() for platform in platform_input.split(",") if platform.strip()]
    if not platforms:
        print("Error: at least one platform is required.", file=sys.stderr)
        sys.exit(1)

    release_date = prompt("Release date (YYYY-MM-DD; blank if unknown)")
    if release_date:
        try:
            date.fromisoformat(release_date)
        except ValueError:
            print("Error: release date must use YYYY-MM-DD format.", file=sys.stderr)
            sys.exit(1)

    icon = prompt("Game icon URL", default="/images/games/game.svg")

    print()
    trivia_en = prompt_multiline("Trivia / about text (English)")
    controls_en = prompt_list("Controls (English)")

    print()
    print("Czech versions — leave blank to reuse English text.")
    trivia_cs_input = prompt_multiline("Trivia / about text (Czech, blank = copy EN)")
    trivia_cs = trivia_cs_input if trivia_cs_input else trivia_en

    controls_cs_input = prompt_list("Controls (Czech, blank = copy EN)")
    controls_cs = controls_cs_input if controls_cs_input else controls_en

    print()
    viewport_w_str = prompt("Game viewport width in pixels", default="1152")
    viewport_h_str = prompt("Game viewport height in pixels", default="864")
    viewport_width = int(viewport_w_str) if viewport_w_str.isdigit() else 1152
    viewport_height = int(viewport_h_str) if viewport_h_str.isdigit() else 864

    # --- Parse Godot export --------------------------------------------------

    print()
    print(f"Parsing '{godot_html}' …")
    parser = GodotExportParser()
    parser.feed(godot_html.read_text(encoding="utf-8"))

    if not parser.script_sources:
        print("Error: no external engine script tags found in the export HTML.", file=sys.stderr)
        sys.exit(1)
    if not parser.init_script:
        print("Error: could not locate the Engine initialisation script block.", file=sys.stderr)
        sys.exit(1)

    engine_js = Path(parser.script_sources[0]).name

    # --- Copy game assets to public/games/{slug}/ ---------------------------

    asset_dest = PUBLIC_GAMES_DIR / slug
    asset_dest.mkdir(parents=True, exist_ok=True)

    copied = []
    for item in export_dir.iterdir():
        if item.is_file() and is_game_asset(item):
            shutil.copy2(item, asset_dest / item.name)
            copied.append(item.name)

    if copied:
        print(f"Copied {len(copied)} asset(s) to public/games/{slug}/:")
        for f in sorted(copied):
            print(f"  {f}")
    else:
        print(f"Warning: no game assets found in '{export_dir}'.")

    # --- Write init.js -------------------------------------------------------

    init_script = patch_canvas_resize_policy(parser.init_script)
    init_script = patch_executable_path(init_script, slug)
    init_js_path = asset_dest / "init.js"
    init_js_path.write_text(init_script, encoding="utf-8")
    print(f"Written init.js to public/games/{slug}/init.js")

    # --- Write Content Collection Data (Metadata Only) ---------------------
    game_metadata = {
        "name": name,
        "engine": "Godot",
        "number": game_number,
        "icon": icon,
        "en": {
            "genre": genre_en,
            "description": trivia_en,
            "controls": controls_en
        },
        "cs": {
            "genre": genre_cs,
            "description": trivia_cs,
            "controls": controls_cs
        },
        "players": {
            "min": player_min,
            "max": player_max,
        },
        "platforms": platforms,
        **({"releaseDate": release_date} if release_date else {}),
        "engineJs": engine_js,
        "initJs": "init.js",
        "viewportWidth": viewport_width,
        "viewportHeight": viewport_height,
    }

    CONTENT_GAMES_DIR.mkdir(parents=True, exist_ok=True)
    json_path = CONTENT_GAMES_DIR / f"{slug}.json"
    json_path.write_text(
        json.dumps(game_metadata, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    print()
    print("Created:")
    print(f"  {json_path.relative_to(PROJECT_ROOT)}")
    print(f"  public/games/{slug}/ ({len(copied)} game asset(s) + init.js)")

if __name__ == "__main__":
    main()
