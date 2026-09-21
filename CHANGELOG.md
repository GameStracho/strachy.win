## [1.1.0] Web Must Grow - 2026-09-21

### Added
- Blog posts with an interactive search bar and image showcase
- Finished games showcase with interactive filters 
- Slide transition between pages
- Blog gallery, select, checkbox and multi select components

### Changed
- Renamed CI/CD pipeline stages
- Added title header and optional description paragraph to `Base` layout
- Unified colors across pages

### Removed
- CI/CD pipeline restrictions to `main` branch

### Fixed
- `Finished Games` page not rendering when navigating via browser arrows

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
