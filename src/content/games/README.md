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

Use the interactive importer for Godot web exports:

```bash
python3 scripts/import-godot.py
```

The script copies only the engine and matching runtime assets to `public/games/{slug}/`, writes `init.js`, and creates the JSON entry here if it does not exist. On re-import, it refreshes the JSON runtime file references while preserving the rest of the game metadata. See [`scripts/README.md`](../../../scripts/README.md) for details.

## Existing games

| File | Game | # |
|---|---|---|
| `pong.json` | Pong | 1 |
