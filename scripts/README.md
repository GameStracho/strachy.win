# scripts/

Developer utilities for the strachy.win project.

The two game importers share prompts, validation, default metadata, and JSON persistence through [`helpers/import.py`](helpers/import.py); engine-specific asset discovery and HTML patching stay in each importer.

## `import-godot.py`

Interactive CLI for importing a desktop or mobile Godot web export (iframe mode) into the games collection.

**Requirements:** Python 3.9+ (standard library only).

### Required Godot 4.7 export settings

In the **Web** export preset:

- **Thread Support:** off
- **Progressive Web App (Service Worker):** disabled
- **Canvas Resize Policy:** Adaptive (`2`)
- Export to a clean directory

### Usage

```bash
python3 scripts/import-godot.py
```

The build path can be either the export `.html` file itself or a directory containing exactly one `.html` export. If there are multiple HTML files, pass the intended export file directly.

Import each available build separately. The script prompts for:

| Prompt | Example / default |
|---|---|
| Game name | `Pong` |
| Path to Godot web build directory or `.html` file | `~/exports/pong` or `~/exports/pong/index.html` |
| Build variant | `desktop` or `mobile` (defaults to `desktop`) |
| Game ID (number) | Positive integer; saved as the JSON `id` |
| Slug | Defaults to a slug made from the game name |
| Viewport width / height | `1920` / `1080` |

The export HTML filename and Godot runtime filenames are discovered from their extensions and script references; names such as `Index.html` / `Index.js` and `Pong.html` / `Pong.js` work without changing the script.

### What it produces

| Output | Path |
|---|---|
| Godot runtime files + patched `index.html` | `public/games/{slug}/{variant}/` |
| Game content entry | `src/content/games/{slug}.json` |

The importer copies the referenced engine `.js`, matching `.wasm` and `.pck` runtime files, matching optional audio worklet / worker scripts, and local `.png` / `.svg` / `.webp` icons or splash images referenced from the HTML. It writes the patched HTML to `index.html`, disables the service worker registration, and injects iframe styles (`data-astro-iframe-patch`).

The generated JSON includes valid starter values for localized genre, description, controls, player count, platform, icon, engine, game ID, `entryHtml`, and viewport dimensions. Edit the JSON to fill in the game’s real metadata. When importing another variant or re-importing a build, only that variant’s build entry is updated; the other variant and game metadata are preserved.

## `import-unity.py`

Interactive CLI for importing a Unity **Web - Desktop** or **Web - Mobile** build (iframe mode).

**Requirements:** Python 3.9+ (standard library only).

### Required Unity 6000.6 export settings

In **Project Settings → Player → Web → Publishing Settings**:

- **Compression Format:** Brotli + enabled **Decompression Fallback**

### Usage

```bash
python3 scripts/import-unity.py
```

Provide the Unity build directory containing its `.loader.js` file and choose `desktop` or `mobile` when prompted. The importer finds the matching `.data`, `.framework.js`, and `.wasm` files by their shared filename stem; compressed `.br`, `.gz`, and `.unityweb` variants are supported. It copies those runtime files, the `StreamingAssets` directory (when present), `TemplateData` (when referenced in the HTML and present), and the patched entry HTML into `public/games/{slug}/{variant}/`.

During import, the script patches the `<canvas>` dimensions, sets `matchWebGLToCanvasSize: false`, and injects iframe CSS (`data-astro-iframe-patch`) including overrides for `#unity-container`, `#unity-fullscreen-container`, `#unity-canvas`, and `#unity-footer` so the game scales to fit the iframe cleanly.

The remaining prompts match the Godot importer: game name, build directory, build variant, positive game ID, URL slug, and viewport width/height (default `1920` / `1080`). Import each variant separately; re-importing one refreshes only its build entry and preserves the other variant and game metadata.

### Tests

```bash
python3 -B -m unittest discover -s tests -p 'test_import_*.py'
```
