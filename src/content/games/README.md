# src/content/games/

One JSON file per playable game. Each file is an entry in the `games` content collection and drives a card on the games page and a playable game route.

See [`../README.md`](../README.md) for the collection schema, and [SPEC.md — Games](../../../SPEC.md#20-games-challenge) for the full feature description.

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
  "number": 1,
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
  "engineJs": "Pong.js",
  "initJs": "init.js",
  "viewportWidth": 1152,
  "viewportHeight": 648
}
```

Game details, localized descriptions, and controls live in this JSON file. `releaseDate` is an optional ISO date. Godot entries use `engineJs` and `initJs` (defaults to `init.js`). Unity entries use `engineJs` for the WebGL loader and include a `unityConfig` object with `dataFile`, `frameworkFile`, `wasmFile`, `companyName`, `productName`, and `productVersion`.

`en.controls` / `cs.controls` are arrays of strings rendered as bullet points on the game page. `players` supports a single count (`min` = `max`) or a range.

## Adding a game

Use the matching interactive importer for Godot or Unity Web - Desktop builds:

```bash
# Godot
python3 scripts/import-godot.py

# Unity Web - Desktop
python3 scripts/import-unity.py
```

The importers copy only the engine runtime assets to `public/games/{slug}/` and create the JSON entry here if it does not exist. On re-import, they refresh their runtime references while preserving the rest of the game metadata. See [`scripts/README.md`](../../../scripts/README.md) for details.

## Existing games

| File | Game | # |
|---|---|---|
| `pong.json` | Pong | 1 |
