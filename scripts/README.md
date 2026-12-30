# scripts/

Developer utilities for the strachy.win project.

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

### Tests

```bash
python3 -B -m unittest discover -s tests -p 'test_import_godot.py'
```
