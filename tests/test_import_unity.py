import importlib.util
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

SCRIPT_PATH = Path(__file__).resolve().parents[1] / "scripts" / "import-unity.py"
SPEC = importlib.util.spec_from_file_location("import_unity", SCRIPT_PATH)
if SPEC is None or SPEC.loader is None:
    raise RuntimeError("Could not load scripts/import-unity.py")
import_unity = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(import_unity)


class ImportUnityTests(unittest.TestCase):
    def test_import_discovers_build_assets_and_preserves_existing_metadata(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            build_dir = root / "build"
            build_files = build_dir / "Build"
            streaming_assets = build_dir / "StreamingAssets" / "aa"
            build_files.mkdir(parents=True)
            streaming_assets.mkdir(parents=True)
            (build_dir / "index.html").write_text(
                """
                <!DOCTYPE html>
                <html>
                  <head><title>Release Game</title></head>
                  <body>
                    <div id="unity-container" class="unity-desktop">
                      <div id="unity-fullscreen-container">
                        <canvas id="unity-canvas" width="960" height="600"></canvas>
                      </div>
                    </div>
                    <script src="Build/Release.loader.js"></script>
                    <script>
                      const config = {
                        dataUrl: "Build/Release.data.br",
                        frameworkUrl: "Build/Release.framework.js.br",
                        codeUrl: "Build/Release.wasm.br",
                        streamingAssetsUrl: "StreamingAssets",
                        companyName: "Example Studio",
                        productName: "Release Game",
                        productVersion: "2.5"
                      };
                    </script>
                  </body>
                </html>
                """,
                encoding="utf-8",
            )
            for filename in (
                "Release.loader.js",
                "Release.data.br",
                "Release.framework.js.br",
                "Release.wasm.br",
                "Release.symbols.json",
            ):
                (build_files / filename).write_text("runtime asset", encoding="utf-8")
            (build_dir / "TemplateData").mkdir()
            (build_dir / "TemplateData" / "favicon.ico").write_text("icon", encoding="utf-8")
            (streaming_assets / "asset.bundle").write_text("streaming asset", encoding="utf-8")

            public_dir = root / "public" / "games"
            content_dir = root / "src" / "content" / "games"
            with (
                mock.patch.object(import_unity, "PUBLIC_GAMES_DIR", public_dir),
                mock.patch.object(import_unity, "CONTENT_GAMES_DIR", content_dir),
            ):
                result = import_unity.import_build(
                    build_dir,
                    "Release Game",
                    9,
                    "release-game",
                    1920,
                    1080,
                )

                expected_files = {
                    "Build/Release.loader.js",
                    "Build/Release.data.br",
                    "Build/Release.framework.js.br",
                    "Build/Release.wasm.br",
                    "StreamingAssets/",
                    "index.html",
                }
                self.assertEqual(result["entry_html"], "desktop/index.html")
                self.assertEqual(set(result["files"]), expected_files)
                self.assertTrue(result["json_created"])
                self.assertTrue(result["needs_encoding_headers"])
                self.assertFalse(result["uses_unityweb"])

                imported_assets = public_dir / "release-game"
                self.assertEqual(
                    {
                        path.relative_to(imported_assets).as_posix()
                        for path in imported_assets.rglob("*")
                        if path.is_file()
                    },
                    {
                        "desktop/Build/Release.loader.js",
                        "desktop/Build/Release.data.br",
                        "desktop/Build/Release.framework.js.br",
                        "desktop/Build/Release.wasm.br",
                        "desktop/StreamingAssets/aa/asset.bundle",
                        "desktop/index.html",
                    },
                )

                patched_html = (imported_assets / "desktop" / "index.html").read_text(
                    encoding="utf-8"
                )
                self.assertIn("data-astro-iframe-patch", patched_html)
                self.assertIn("#unity-fullscreen-container", patched_html)
                self.assertIn("matchWebGLToCanvasSize: false,", patched_html)
                self.assertIn('width="1920" height="1080"', patched_html)

                json_path = content_dir / "release-game.json"
                game_data = json.loads(json_path.read_text(encoding="utf-8"))
                self.assertEqual(game_data["engine"], "Unity")
                self.assertEqual(game_data["id"], 9)
                desktop_build = game_data["webBuilds"]["desktop"]
                self.assertEqual(desktop_build["entryHtml"], "desktop/index.html")
                self.assertEqual(desktop_build["viewportWidth"], 1920)
                self.assertEqual(desktop_build["viewportHeight"], 1080)

                game_data["en"]["description"] = "User-authored description."
                game_data["webBuilds"]["desktop"]["entryHtml"] = "stale/index.html"
                json_path.write_text(json.dumps(game_data), encoding="utf-8")
                result = import_unity.import_build(
                    build_dir,
                    "Changed Name",
                    10,
                    "release-game",
                    1280,
                    720,
                )

                self.assertFalse(result["json_created"])
                updated_game_data = json.loads(json_path.read_text(encoding="utf-8"))
                self.assertEqual(updated_game_data["name"], "Release Game")
                self.assertEqual(updated_game_data["id"], 9)
                self.assertEqual(
                    updated_game_data["webBuilds"]["desktop"]["entryHtml"],
                    "desktop/index.html",
                )
                self.assertEqual(
                    updated_game_data["webBuilds"]["desktop"]["viewportWidth"],
                    1280,
                )
                self.assertEqual(
                    updated_game_data["en"]["description"], "User-authored description."
                )

                import_unity.import_build(
                    build_dir,
                    "Changed Name",
                    10,
                    "release-game",
                    390,
                    844,
                    variant="mobile",
                )
                updated_game_data = json.loads(json_path.read_text(encoding="utf-8"))
                self.assertEqual(set(updated_game_data["webBuilds"]), {"desktop", "mobile"})
                self.assertEqual(
                    updated_game_data["webBuilds"]["mobile"]["entryHtml"],
                    "mobile/index.html",
                )
                self.assertEqual(
                    updated_game_data["webBuilds"]["mobile"]["viewportWidth"], 390
                )
                self.assertEqual(
                    updated_game_data["en"]["description"], "User-authored description."
                )


if __name__ == "__main__":
    unittest.main()
