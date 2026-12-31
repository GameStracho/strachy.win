# public/games/

Static Godot and Unity web builds served by Astro in iframe mode. One subdirectory per game.

See [SPEC.md — Games](../../docs/SPEC.md#games) for full details, and [`scripts/README.md`](../../scripts/README.md) for required export settings and how to add a new game.

## Directory layout

```
public/games/
└── {slug}/
    ├── desktop/                # Desktop build runtime files + patched index.html
    └── mobile/                 # Mobile build runtime files + patched index.html
```

Files under `public/` are copied to `dist/` unchanged at build time and served at `/games/{slug}/…`.

## Adding a Godot game

Export using **Godot 4.7** (export preset **Web**) with:

- **Thread Support:** off
- **Progressive Web App (Service Worker):** disabled
- **Canvas Resize Policy:** Adaptive (`2`)
- Export to a clean directory

Then run:

```bash
python3 scripts/import-godot.py
```

The script copies the engine JavaScript, matching WebAssembly and resource pack files, optional audio worklet/worker scripts, referenced local icons/splash images, and a patched `index.html` into the selected build variant folder.

## Adding a Unity game

Export using **Unity 6000.6** (**Project Settings → Player → Web → Publishing Settings**) with:

- **Compression Format:** Brotli + enabled **Decompression Fallback**

Then run:

```bash
python3 scripts/import-unity.py
```

The script discovers the Unity loader and matching runtime assets, copies `StreamingAssets` (and `TemplateData` when referenced) if present, patches the entry HTML for iframe scaling, and creates or refreshes only the selected build variant in the game JSON entry.

## Existing games

| Slug | Game |
|---|---|
| `pong/` | Pong |
| `tyrian/` | Tyrian |
