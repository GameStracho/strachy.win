## [1.2.0] Game Pages Remastered - 2026-12-31

### Added
- Games page with Native, Godot, and Unity sections and searchable game cards
- Play and fullscreen buttons on pages for exported games
- Playable web build of the `Tyrian` game
- New `import-unity.py` script for importing builds from Unity
- Desktop and mobile web-build variants with selectable game-page tabs
- A new stage in the CI/CD pipeline that executes Python tests

### Changed
- Updated visuals of pages for exported games
- Renamed the `new_game.py` script to `import-godot.py` and simplified it
- Imported the latest version of the `Pong` game
- Game build selection is saved in the `version` URL parameter

### Fixed
- Page title and favicon are now restored after a game is loaded
- Godot initialization scripts no longer leak top-level declarations
- Stringified back href paths

### Removed
- `20-games-challenge` pages

---

## [1.1.0] Web Must Grow - 2026-12-22

### Added
- Blog posts with an interactive search bar and image showcase
- Finished games showcase with interactive filters 
- Slide transition between pages
- Blog gallery, select, checkbox, and multi-select components
- Project cards for `strachy.win` and `StrachyBot` projects
- Hamburger menu to navbar for small screens
- Automatic redirect from `/` to `/en` or `/cs` pages based on the browser's `Accept-Language` header
- Current year indicator in the footer
- Linter and type checks to CI
- Website logo
- Automatic theme detection based on browser settings
- Update date to project pages and blog posts
- Publish date to project pages

### Changed
- Renamed CI/CD pipeline stages
- Added title header and optional description paragraph to `Base` layout
- Unified colors across pages
- Renamed `WIP` project badge to `Active`
- Replaced language links with a switch button
- Default focus border color for all elements
- Overhauled project page
  - Replaced individual links with tech stack badges
  - Added emojis to project cards
  - Added links to detailed project pages with features, gallery, links, and tech stack
- Restructured components
- Moved version indicator to a comment in the `Base` layout
- Moved config files to `config` and documentation to `docs`

### Fixed
- Offset header anchors for on-page navigation

### Removed
- CI/CD pipeline restrictions to `main` branch
- Nginx web server
- Project page and blog post article padding
- Long description from project pages

---

## [1.0.0] Initial Release - 2026-06-22

### Added
- Home page featuring an overview of projects:
  - 20 Games Challenge
  - StipLog
  - SV-Comp Evaluation Scripts
  - GolfMania
  - Tournament Manager
- Internationalization (i18n) support for `English` and `Czech`
- Custom `404` error page
- Toggle for dark/light mode
- Demo version of the `Pong` game
- Project documentation
- CI/CD pipeline that builds the project and runs automated tests
- 87 end-to-end and unit tests using Playwright
- Script for adding a game from the `20 Games Challenge` exported from `Godot Engine`
