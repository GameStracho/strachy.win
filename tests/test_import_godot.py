import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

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

    def test_parse_resolution(self) -> None:
        self.assertEqual(import_godot.import_helpers.parse_resolution("1920x1080"), (1920, 1080))
        self.assertEqual(import_godot.import_helpers.parse_resolution("1280 × 720"), (1280, 720))
        with self.assertRaises(ValueError):
            import_godot.import_helpers.parse_resolution("0x720")

    def test_import_uses_file_suffixes_and_refreshes_existing_runtime_references(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            export_dir = root / "export"
            export_dir.mkdir()
            html_path = export_dir / "Index.HTML"
            html_path.write_text(
                '<script src="Index.js?version=1"></script>'
                '<script>const config = {"executable":"Index","serviceWorker":true};'
                "const engine = new Engine(config); "
                "const statusOverlay = document.getElementById('status'); "
                "const statusProgress = document.getElementById('status-progress'); "
                "const statusNotice = document.getElementById('status-notice'); "
                "engine.startGame({});</script>",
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
            result = import_godot.import_export(
                html_path,
                "Index Game",
                7,
                "index-game",
                1920,
                1080,
                public_dir,
                content_dir,
            )

            expected_files = {
                "Index.js",
                "Index.wasm",
                "Index.wasm32.nothreads.wasm",
                "Index.pck",
                "Index.audio.worklet.js",
                "Index.audio.position.worklet.js",
                "Index.worker.js",
            }
            self.assertEqual(set(result["files"]), expected_files)
            self.assertEqual(
                {path.name for path in (public_dir / "index-game" / "desktop").iterdir()},
                expected_files | {"init.js"},
            )

            game_json_path = content_dir / "index-game.json"
            game_data = json.loads(game_json_path.read_text(encoding="utf-8"))
            self.assertEqual(game_data["number"], 7)
            desktop_build = game_data["webBuilds"]["desktop"]
            self.assertEqual(desktop_build["engineJs"], "desktop/Index.js")
            self.assertEqual(desktop_build["initJs"], "desktop/init.js")
            self.assertEqual(desktop_build["viewportWidth"], 1920)
            self.assertEqual(desktop_build["viewportHeight"], 1080)
            self.assertEqual(game_data["players"], {"min": 1, "max": 1})
            self.assertEqual(game_data["platforms"], ["Web"])
            self.assertEqual(game_data["en"]["controls"], ["Add controls here."])

            init_script = (
                public_dir / "index-game" / "desktop" / "init.js"
            ).read_text(encoding="utf-8")
            self.assertIn('"executable":"/games/index-game/desktop/Index"', init_script)
            self.assertIn('"canvasResizePolicy": 0', init_script)
            self.assertIn('"serviceWorker":false', init_script)
            self.assertIn("document.querySelector('[data-game-status]')", init_script)
            self.assertIn("document.querySelector('[data-game-progress]')", init_script)
            self.assertIn("document.querySelector('[data-game-notice]')", init_script)
            self.assertNotIn("getElementById('status", init_script)
            self.assertTrue(init_script.startswith("(function () {"))
            self.assertTrue(init_script.rstrip().endswith("})();"))

            game_json_path.write_text(
                '{"custom":"keep","engineJs":"init.js","initJs":"old-init.js"}\n',
                encoding="utf-8",
            )
            second_result = import_godot.import_export(
                html_path,
                "Changed Name",
                8,
                "index-game",
                1280,
                720,
                public_dir,
                content_dir,
            )
            self.assertFalse(second_result["json_created"])
            updated_game_data = json.loads(game_json_path.read_text(encoding="utf-8"))
            self.assertEqual(updated_game_data["custom"], "keep")
            self.assertEqual(
                updated_game_data["webBuilds"]["desktop"]["engineJs"], "desktop/Index.js"
            )
            self.assertEqual(
                updated_game_data["webBuilds"]["desktop"]["initJs"], "desktop/init.js"
            )

            import_godot.import_export(
                html_path,
                "Changed Name",
                8,
                "index-game",
                390,
                844,
                public_dir,
                content_dir,
                variant="mobile",
            )
            updated_game_data = json.loads(game_json_path.read_text(encoding="utf-8"))
            self.assertEqual(
                set(updated_game_data["webBuilds"]), {"desktop", "mobile"}
            )
            self.assertEqual(
                updated_game_data["webBuilds"]["mobile"]["viewportWidth"], 390
            )


if __name__ == "__main__":
    unittest.main()
