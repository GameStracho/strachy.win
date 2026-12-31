import importlib.util
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

SCRIPT_PATH = Path(__file__).resolve().parents[1] / "scripts" / "import-godot.py"
SPEC = importlib.util.spec_from_file_location("import_godot", SCRIPT_PATH)
if SPEC is None or SPEC.loader is None:
    raise RuntimeError("Could not load scripts/import-godot.py")
import_godot = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(import_godot)


class ImportGodotTests(unittest.TestCase):
    def test_build_variant_validation(self) -> None:
        self.assertEqual(import_godot.import_helpers.validate_build_variant(" MOBILE "), "mobile")
        with self.assertRaises(ValueError):
            import_godot.import_helpers.validate_build_variant("tablet")

    def test_validate_game_inputs(self) -> None:
        self.assertEqual(
            import_godot.import_helpers.validate_game_inputs("Pong", 1, "Pong-Game", 1920, 1080),
            "pong-game",
        )
        with self.assertRaises(ValueError):
            import_godot.import_helpers.validate_game_inputs("Pong", 1, "bad slug", 1920, 1080)
        with self.assertRaises(ValueError):
            import_godot.import_helpers.validate_game_inputs("Pong", 1, "pong", 0, 1080)

    def test_import_uses_file_suffixes_and_refreshes_existing_runtime_references(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            export_dir = root / "export"
            export_dir.mkdir()
            html_path = export_dir / "Index.HTML"
            html_path.write_text(
                "<!DOCTYPE html><html><head>"
                '<link rel="icon" href="Index.png">'
                "</head><body>"
                '<canvas id="canvas"></canvas>'
                '<script src="Index.js?version=1"></script>'
                '<script>const GODOT_CONFIG = {"executable":"Index","serviceWorker":"Index.service.worker.js","canvasResizePolicy":2};'
                "const engine = new Engine(GODOT_CONFIG); engine.startGame({});</script>"
                "</body></html>",
                encoding="utf-8",
            )
            self.assertEqual(import_godot.find_export_html(export_dir), html_path)

            runtime_files = (
                "Index.js",
                "Index.wasm",
                "Index.wasm32.nothreads.wasm",
                "Index.pck",
                "Index.audio.worklet.js",
                "Index.audio.position.worklet.js",
                "Index.worker.js",
                "Unused.wasm",
                "favicon.ico",
                "Index.png",
            )
            for filename in runtime_files:
                (export_dir / filename).write_text("asset", encoding="utf-8")

            public_dir = root / "public" / "games"
            content_dir = root / "src" / "content" / "games"
            with (
                mock.patch.object(import_godot, "PUBLIC_GAMES_DIR", public_dir),
                mock.patch.object(import_godot, "CONTENT_GAMES_DIR", content_dir),
            ):
                result = import_godot.import_export(
                    html_path,
                    "Index Game",
                    7,
                    "index-game",
                    1920,
                    1080,
                )

                expected_files = {
                    "Index.js",
                    "Index.wasm",
                    "Index.wasm32.nothreads.wasm",
                    "Index.pck",
                    "Index.audio.worklet.js",
                    "Index.audio.position.worklet.js",
                    "Index.worker.js",
                    "Index.png",
                    "index.html",
                }
                self.assertEqual(result["entry_html"], "desktop/index.html")
                self.assertEqual(set(result["files"]), expected_files)
                self.assertTrue(result["json_created"])
                self.assertTrue(result["uses_threads"])
                self.assertFalse(result["fixed_canvas_policy"])
                self.assertEqual(
                    {path.name for path in (public_dir / "index-game" / "desktop").iterdir()},
                    expected_files,
                )

                game_json_path = content_dir / "index-game.json"
                game_data = json.loads(game_json_path.read_text(encoding="utf-8"))
                self.assertEqual(game_data["id"], 7)
                self.assertEqual(game_data["engine"], "Godot")
                desktop_build = game_data["webBuilds"]["desktop"]
                self.assertEqual(desktop_build["entryHtml"], "desktop/index.html")
                self.assertEqual(desktop_build["viewportWidth"], 1920)
                self.assertEqual(desktop_build["viewportHeight"], 1080)
                self.assertEqual(game_data["players"], {"min": 1, "max": 1})
                self.assertEqual(game_data["platforms"], ["Web"])
                self.assertEqual(game_data["en"]["controls"], [])

                patched_html = (
                    public_dir / "index-game" / "desktop" / "index.html"
                ).read_text(encoding="utf-8")
                self.assertIn("data-astro-iframe-patch", patched_html)
                self.assertIn('"serviceWorker":""', patched_html)

                game_json_path.write_text(
                    '{"custom":"keep","webBuilds":{"desktop":{"entryHtml":"old.html","viewportWidth":800,"viewportHeight":600}}}\n',
                    encoding="utf-8",
                )
                second_result = import_godot.import_export(
                    html_path,
                    "Changed Name",
                    8,
                    "index-game",
                    1280,
                    720,
                )
                self.assertFalse(second_result["json_created"])
                updated_game_data = json.loads(game_json_path.read_text(encoding="utf-8"))
                self.assertEqual(updated_game_data["custom"], "keep")
                self.assertEqual(
                    updated_game_data["webBuilds"]["desktop"]["entryHtml"],
                    "desktop/index.html",
                )
                self.assertEqual(
                    updated_game_data["webBuilds"]["desktop"]["viewportWidth"],
                    1280,
                )

                import_godot.import_export(
                    html_path,
                    "Changed Name",
                    8,
                    "index-game",
                    390,
                    844,
                    variant="mobile",
                )
                updated_game_data = json.loads(game_json_path.read_text(encoding="utf-8"))
                self.assertEqual(set(updated_game_data["webBuilds"]), {"desktop", "mobile"})
                self.assertEqual(
                    updated_game_data["webBuilds"]["mobile"]["entryHtml"],
                    "mobile/index.html",
                )
                self.assertEqual(
                    updated_game_data["webBuilds"]["mobile"]["viewportWidth"],
                    390,
                )


if __name__ == "__main__":
    unittest.main()
