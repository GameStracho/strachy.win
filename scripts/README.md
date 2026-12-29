# scripts/

Developer utilities for the strachy.win project.

## new_game.py

Interactive CLI wizard that generates game subpages from a Godot HTML5 export.

**Requirements:** Python 3 (stdlib only — no `pip install` needed)

### Usage

```bash
python3 scripts/new_game.py
```

Run from the project root. The script will prompt for:

| Prompt | Example |
|---|---|
| Path to Godot HTML5 export directory | `~/exports/pong` |
| Game display name | `Pong` |
| Genre in English and Czech | `Sports` / `Sportovní` |
| Minimum and maximum players | `1` / `2` |
| Platforms | `Web` |
| Release date (optional) | `2026-12-22` |
| URL slug (default: auto-generated) | `pong` |
| English trivia paragraph | `Pong is …` |
| Czech trivia paragraph | `Pong je …` |
| English controls description | `Use W/S keys …` |
| Czech controls description | `Použijte klávesy W/S …` |

### What it produces

| Output | Path |
|---|---|
| Game assets | `public/games/{slug}/` |
| Engine init script | `public/games/{slug}/init.js` |
| Game content entry | `src/content/games/{slug}.json` |

The generated JSON entry includes the game's display metadata, descriptions, controls, and engine assets. The script sets `canvasResizePolicy: 0` in the Godot engine init script for fixed-size rendering. The game page is generated automatically at build time by the dynamic Astro route — no HTML editing required.

### After running

```bash
docker compose --project-directory . -f config/docker-compose.yml up --build
```
