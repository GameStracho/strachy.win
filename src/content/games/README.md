# src/content/games/

One JSON file per playable game. Each file is an entry in the `games` content collection and drives a card on the games page and a playable game route.

See [`../README.md`](../README.md) for the collection schema, and [SPEC.md — 20 Games Challenge](../../../SPEC.md#20-games-challenge) for the full feature description.

## File naming

The filename (without `.json`) becomes the **URL slug**:

```
src/content/games/pong.json  →  /en/games/pong/
                              →  /cs/games/pong/
```

## JSON schema

```jsonc
{
  "name": "Pong",           // Display name shown in headings and the game list
  "engine": "Godot",        // Native, Godot, or Unity (defaults to Godot)
  "number": 1,              // Challenge entry number (used for ordering)
  "engineJs": "pong.js",    // Godot Engine JS filename under public/games/{slug}/
  "triviaEn": "…",          // About paragraph — English
  "triviaCs": "…",          // About paragraph — Czech
  "controlsEn": ["W / S — player 1", "↑ / ↓ — player 2"],  // Controls — English
  "controlsCs": ["W / S — hráč 1",   "↑ / ↓ — hráč 2"]    // Controls — Czech
}
```

All fields except `engine` are required. `controlsEn` / `controlsCs` are arrays of strings rendered as `<li>` items on the game page.

## Adding a game

Do **not** create these files manually. Use the interactive generator:

```bash
python3 scripts/new_game.py
```

The script copies game assets to `public/games/{slug}/`, writes `init.js`, and creates the JSON entry here. See [`scripts/README.md`](../../../scripts/README.md) for details.

## Existing games

| File | Game | # |
|---|---|---|
| `pong.json` | Pong | 1 |
