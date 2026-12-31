# src/content/games/

One JSON file per playable game. Each file is an entry in the `games` content collection and drives a card on the games page and a playable game route.

See [`../README.md`](../README.md) for the collection schema, and [SPEC.md — Games](../../../docs/SPEC.md#20-games-challenge) for the full feature description.

## File naming

The filename (without `.json`) becomes the **URL slug**:

```
src/content/games/pong.json  →  /en/games/pong/
                              →  /cs/games/pong/
```

## JSON schema

```jsonc
{
  "name": "Pong",
  "engine": "Godot", // Godot, Unity, or Native
  "id": 1,
  "icon": "/images/games/game.svg",
  "en": {
    "genre": "Sports",
    "description": "Game description.",
    "controls": ["W / S — player 1"]
  },
  "cs": {
    "genre": "Sportovní",
    "description": "Popis hry.",
    "controls": ["W / S — hráč 1"]
  },
  "players": { "min": 2, "max": 2 },
  "platforms": ["Web"],
  "webBuilds": {
    "desktop": {
      "entryHtml": "desktop/index.html",
      "viewportWidth": 1152,
      "viewportHeight": 648
    },
    "mobile": {
      "entryHtml": "mobile/index.html",
      "viewportWidth": 390,
      "viewportHeight": 844
    }
  }
}
```

Game details, localized descriptions, and controls live in this JSON file. `releaseDate` is an optional ISO date. Add either or both `webBuilds.desktop` and `webBuilds.mobile`; each build points to its iframe `entryHtml` (relative to `/games/{slug}/`) and viewport dimensions.

`en.controls` / `cs.controls` are arrays of strings rendered as bullet points on the game page. `players` supports a single count (`min` = `max`) or a range.

## Adding a game

Use the matching interactive importer for a Godot web export or Unity Web build. Choose desktop or mobile, and run the importer once for each build you want to provide:

```bash
# Godot
python3 scripts/import-godot.py

# Unity Web - Desktop or Web - Mobile
python3 scripts/import-unity.py
```

The importers copy the build assets and patched entry HTML to `public/games/{slug}/{variant}/` and create the JSON entry here if it does not exist. On re-import, they refresh only the selected variant while preserving other builds and game metadata. The game page shows tabs for available builds and stores the selected variant in the `version` URL parameter. See [`scripts/README.md`](../../../scripts/README.md) for required Godot 4.7 and Unity 6000.6 export settings and full details.

## Existing games

| File | Game | ID |
|---|---|---|
| `pong.json` | Pong | 1 |
| `tyrian.json` | Tyrian | 2 |
