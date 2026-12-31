# public/games/

Static Godot and Unity web runtime assets, served by Astro. One subdirectory per game.

See [SPEC.md — 20 Games Challenge](../../SPEC.md#20-games-challenge) for full details, and [`scripts/README.md`](../../scripts/README.md) for how to add a new game.

## Directory layout

```
public/games/
└── {slug}/
    ├── desktop/                # Desktop build runtime files
    └── mobile/                 # Mobile build runtime files, when available
```

Files under `public/` are copied to `dist/` unchanged at build time and served at `/games/{slug}/…`.

## `init.js`

Generated inside each build variant folder by `scripts/import-godot.py`. It bootstraps the Godot engine on the page canvas with `canvasResizePolicy: 0` (fixed size, no auto-scaling). The importer discovers runtime files from the HTML script reference and matching suffixes, so the export can use names such as `Index.*` or `Pong.*`.

## Adding a Godot game

```bash
python3 scripts/import-godot.py
```

The script copies only the engine JavaScript, its matching WebAssembly and resource pack files, and any matching audio worklet or worker scripts into the selected build variant folder. It does not copy the export HTML, icons, or unrelated files.

## Adding a Unity game

```bash
python3 scripts/import-unity.py
```

The script discovers the Unity loader and matching runtime assets, copies `StreamingAssets` when present, and creates or refreshes only the selected build variant in the game JSON entry.

## Existing games

| Slug | Game |
|---|---|
| `pong/` | Pong |
