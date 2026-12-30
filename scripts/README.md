# scripts/

Developer utilities for the strachy.win project.

The two game importers share prompts, validation, default metadata, and JSON persistence through [`helpers/import.py`](helpers/import.py); engine-specific asset discovery stays in each importer.

## `import-godot.py`

Interactive CLI for importing a Godot web export into the games collection.

**Requirements:** Python 3.9+ (standard library only).

### Usage

```bash
python3 scripts/import-godot.py
```

The build path can be either the export `.html` file itself or a directory containing exactly one `.html` export. If there are multiple HTML files, pass the intended export file directly.

The script prompts for:

| Prompt | Example / default |
|---|---|
| Game name | `Pong` |
| Path to the Godot web build | `~/exports/pong` or `~/exports/pong/Index.html` |
| Game ID | Positive integer; saved as the JSON `number` |
| URL slug | Defaults to a slug made from the game name |
| Resolution | `1920x1080` |

The export HTML filename and Godot runtime filenames are discovered from their extensions and script references; names such as `Index.html` / `Index.js` and `Pong.html` / `Pong.js` work without changing the script.

### What it produces

| Output | Path |
|---|---|
| Godot runtime files | `public/games/{slug}/` |
| Engine init script | `public/games/{slug}/init.js` |
| Game content entry | `src/content/games/{slug}.json` |

Only the referenced engine `.js`, matching `.wasm` and `.pck` runtime files, and matching optional audio worklet / worker scripts are copied. The export HTML, icons, and unrelated files are not copied. The init script is adjusted to load the paired executable from `/games/{slug}/` and use a fixed canvas size.

The generated JSON includes valid starter values for localized genre, description, controls, player count, platform, icon, engine, game ID, runtime script, and resolution. Edit the JSON to fill in the game’s real metadata. When re-importing an existing game, the script updates only its `engineJs` and `initJs` references; all other JSON metadata is preserved.

## `import-unity.py`

Interactive CLI for importing a Unity **Web - Desktop** build.

**Requirements:** Python 3.9+ (standard library only).

```bash
python3 scripts/import-unity.py
```

Provide the Unity build directory containing its `.loader.js` file. The importer finds the matching `.data`, `.framework.js`, and `.wasm` files by their shared filename stem; compressed `.br`, `.gz`, and `.unityweb` variants are supported. It copies those runtime files and the `StreamingAssets` directory when present, while skipping the HTML shell, `TemplateData`, symbols, and unrelated files.

The script reads company, product, version, and StreamingAssets settings from the build HTML when available, then writes them with the runtime paths into `unityConfig`. Missing product metadata uses editable defaults in the generated JSON. When re-importing, it refreshes the Unity engine/runtime config while preserving other game metadata.

The prompts match the Godot importer: game name, build directory, positive game ID, URL slug, and resolution (default `1920x1080`).

### Tests

```bash
python3 -B -m unittest discover -s tests -p 'test_import_*.py'
```
