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
  "genre": { "en": "Sports", "cs": "Sportovní" },
  "players": { "min": 2, "max": 2 },
  "platforms": ["Web"],
  "releaseDate": "2026-12-22",
  "engineJs": "Pong.js",
  "initJs": "init.js",
  "triviaEn": "…",
  "triviaCs": "…",
  "controlsEn": ["W / S — player 1"],
  "controlsCs": ["W / S — hráč 1"],
  "viewportWidth": 1152,
  "viewportHeight": 648
}
```

Game details, descriptions, and controls live in this JSON file. Required fields are name, engine, number, icon, genre, players, platforms, engineJs, descriptions, controls, and viewport dimensions; `releaseDate` is an optional ISO date. Godot entries use `engineJs` and `initJs` (defaults to `init.js`). Unity entries use `engineJs` for the WebGL loader and include a `unityConfig` object with `dataFile`, `frameworkFile`, `wasmFile`, `companyName`, `productName`, and `productVersion`.

`controlsEn` / `controlsCs` are arrays of strings rendered as bullet points on the game page. `players` supports a single count (`min` = `max`) or a range.

## Adding a game

Use the interactive generator for Godot HTML5 exports:

```bash
python3 scripts/new_game.py
```

The script copies game assets to `public/games/{slug}/`, writes `init.js`, and creates the JSON entry here. See [`scripts/README.md`](../../../scripts/README.md) for details.

## Existing games

| File | Game | # |
|---|---|---|
| `pong.json` | Pong | 1 |
