# strachy.win — Project Specification

Personal project portfolio hub, served at **strachy.win**.  
Server-rendered site with bilingual support (English / Czech), dark mode, and embedded Godot games.
Built with Astro SSR and Tailwind CSS, running on Bun.

---

## Technology Stack

| Layer | Tool | Version |
|---|---|---|
| Framework | Astro (SSR) | v5.x |
| React integration | @astrojs/react | v4.x |
| Tailwind integration | @astrojs/tailwind | v5.x |
| Styling | Tailwind CSS | v3.4.x |
| Package manager / build runner | Bun | v1.3.x |
| Web server | Astro standalone adapter on Bun | v1.3.x |
| Containerisation | Docker + Docker Compose | v2 |
| Public tunnel | Cloudflare Tunnel (`cloudflared`) | latest |
| Game engine (games) | Godot Engine | 4.x (HTML5 export) |
| Generator script | Python | 3 (stdlib only) |
| Testing (E2E) | Playwright (core) | v1.60.x |
| Testing (runner) | bun:test | built-in with Bun |

Tailwind CSS class usage is scanned from `.astro`, `.html`, `.ts`, and `.tsx` files.  
There is no JavaScript framework used at runtime — all interactivity (dark mode toggle, language switch) is vanilla JS written inline in Astro components.  
React (`@astrojs/react`) is registered as an integration and reserved for future interactive islands.

---

## Repository Layout

```
StrachyDotWin/
├── package.json             # Scripts: dev, build, preview
├── bunfig.toml              # Bun configuration (test timeout, preload)
├── tsconfig.json             # TypeScript settings used by Astro and editor tooling
├── .dockerignore            # Excludes .astro/, dist/, node_modules, .git, .env
├── .env                     # Local config (gitignored) — see .env.example
├── .env.example             # Template for .env
├── config/
│   ├── astro.config.mjs      # Astro integrations and dev server headers
│   ├── biome.jsonc           # Biome formatting and lint rules
│   ├── Dockerfile             # Multi-stage: Bun+Astro builder → Bun SSR runtime
│   ├── docker-compose.yml    # develop and public profiles
│   ├── playwright.config.ts  # Playwright E2E configuration
│   └── tailwind.config.js    # Tailwind theme and content paths
├── scripts/
│   ├── import-godot.py      # Godot web export importer → runtime assets + content JSON
│   └── import-unity.py      # Unity Web - Desktop importer → runtime assets + content JSON
├── tests/                   # Test suite (bun test)
│   ├── setup.ts             # Global preview server + Chromium lifecycle (preloaded)
│   ├── helpers.ts           # Shared BASE_URL and newPage() factory
│   ├── content.test.ts      # Unit: content collection schema validation
│   ├── redirects.test.ts    # Redirect chain and 404 tests
│   ├── ui.test.ts           # JS: dark mode, language switcher, footer year
│   ├── navigation.test.ts   # E2E: click-through flows
│   └── pages/               # Per-page browser tests
│       ├── en-home.test.ts
│       ├── cs-home.test.ts
│       ├── en-games-list.test.ts
│       ├── cs-games-list.test.ts
│       ├── en-pong.test.ts
│       └── cs-pong.test.ts
├── public/
│   └── games/               # Godot and Unity web runtime assets, one subdirectory per game
│       └── {slug}/          # e.g. pong/ — engine-specific runtime files
└── src/
    ├── styles/
    │   └── global.css       # Tailwind entry point (@tailwind base/components/utilities)
    ├── layouts/
    │   └── Base.astro       # Full page shell used by every page
    ├── components/
    │   ├── Nav.astro         # Sticky nav with logo, language switcher, dark mode toggle
    │   ├── Footer.astro      # Copyright footer
    │   ├── ProjectCard.astro # Card component for project listings
    │   ├── CardLink.astro    # Link row inside a ProjectCard
    │   └── games/
    │       ├── GamesList.tsx # Searchable game catalog grouped by engine
    │       └── GameCard.tsx  # Linked game card with SVG icon
    ├── content/
    │   ├── config.ts         # Astro content collection schema (games)
    │   └── games/            # One JSON file per game (content collection entries)
    │       └── {slug}.json   # e.g. pong.json
    └── pages/
        ├── index.astro                        # Root locale redirect
        └── [lang]/
            ├── index.astro                    # Localized landing page
            └── games/
                ├── index.astro                # Games catalog
                └── [slug].astro               # Dynamic game page
```

---

## Docker Services

Docker Compose uses **profiles** to separate the development and production environments.

### `develop` profile

```
docker compose --project-directory . -f config/docker-compose.yml --profile develop up --build
# or with COMPOSE_PROFILES=develop in .env:
docker compose --project-directory . -f config/docker-compose.yml up --build
```

| Service | Image | Purpose |
|---|---|---|
| `astro-dev` | Built from `config/Dockerfile` | Runs the built Astro SSR app on a configurable host port |

The Astro server is built during `docker build` and runs directly with Bun. There is no live-reload mechanism inside Docker. Any change requires `docker compose --project-directory . -f config/docker-compose.yml up --build` to rebuild the image.

### `public` profile

```
docker compose --project-directory . -f config/docker-compose.yml --profile public up --build
```

| Service | Image | Purpose |
|---|---|---|
| `astro` | Built from `config/Dockerfile` | Production Astro SSR server running with Bun |
| `cloudflared` | `cloudflare/cloudflared:latest` | Cloudflare Tunnel — exposes `astro` to strachy.win without opening firewall ports |

### Environment variables (`.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `80` | Host port for `astro-dev` |
| `COMPOSE_PROFILES` | `public` | Active Docker Compose profile |
| `CF_TUNNEL_TOKEN` | — | Cloudflare Tunnel token (required for `public` profile) |

---

## Build Pipeline

```
src/styles/global.css
      │  Astro + @astrojs/tailwind wires Tailwind into the build
      │  Tailwind scans src/**/*.{astro,html,ts,tsx} for used class names
      ▼
astro build  (Bun as runner; output: server)
      │
      ▼
dist/            ──(config/Dockerfile Stage 2)──►  /app/dist/
  client/          (static assets)
  server/entry.mjs (SSR server entrypoint, run with Bun)
```

Scripts in `package.json`:

| Script | Command | Use |
|---|---|---|
| `bun run dev` | `astro dev` | Local development server with hot-reload and COOP/COEP headers |
| `bun run build` | `astro build` | Production SSR build; invoked automatically by `config/Dockerfile` |
| `bun run preview` | `astro preview` | Preview the build locally |
| `bun test` | `bun test` | Run the full test suite (requires `dist/` — run `bun run build` first) |

`bun run dev` starts Astro's built-in dev server (default port 4321). COOP/COEP headers are added by Astro middleware for the Godot game pages. The build output in `dist/` does not need to be committed.

---

## Routing & URL Structure

Astro's file-based routing under `src/pages/` directly produces the desired URL structure. No separate web server rewriting is required.

| URL | Source file |
|---|---|
| `/en/` | `src/pages/[lang]/index.astro` |
| `/en/games/` | `src/pages/[lang]/games/index.astro` |
| `/en/games/{slug}/` | `src/pages/[lang]/games/[slug].astro` |
| `/cs/` | `src/pages/[lang]/index.astro` |
| `/cs/games/` | `src/pages/[lang]/games/index.astro` |
| `/cs/games/{slug}/` | `src/pages/[lang]/games/[slug].astro` |
| `/games/{slug}/…` | `public/games/{slug}/…` (served verbatim from `public/`) |

Dynamic game pages are driven by the `games` content collection. Legacy `/20-games-challenge/` URLs redirect to their corresponding `/games/` route.

---

## Astro Layout

Every page uses `src/layouts/Base.astro` as its layout shell.

**Props:**

| Prop | Type | Default | Description |
|---|---|---|---|
| `lang` | `'en' \| 'cs'` | — | Sets `<html lang>` and determines which locale components render |
| `title` | `string` | `'strachy.win'` | `<title>` element content |
| `description` | `string` | site tagline | `<meta name="description">` content |
| `backHref` | `string` | — | If provided, renders a `←` back-navigation link above the page slot |
| `backLabel` | `string` | — | Label text for the back link (displayed as `← {backLabel}`) |

**Named slot:** `head` — allows individual pages to inject extra `<meta>` or `<link>` tags into `<head>`.

The layout inlines a dark-mode initialisation script before the first paint (reads `localStorage`) to avoid a flash of unstyled content.

---

## Components

All shared UI is implemented as `.astro` components in `src/components/`.

### `Nav.astro`

**Props:** `lang: 'en' | 'cs'`

Sticky nav bar containing: logo link, language switcher (conditional rendering based on `lang`), and dark mode toggle (sun/moon SVG icons). Inline `<script is:inline>` handles `toggleTheme()` and sets the language switcher `href`:

- CS link: `el.href = '/cs' + window.location.pathname.replace(/^\/en/, '')`
- EN link: `el.href = '/en' + window.location.pathname.replace(/^\/cs/, '')`

### `Footer.astro`

**Props:** `lang: 'en' | 'cs'`

Copyright footer. Year is set dynamically via `new Date().getFullYear()` in an inline script.

### `ProjectCard.astro`

**Props:** `title: string`, `year: string`, `wip?: boolean`, `description: string`

Card article with title + badges (year, optional WIP), description, `border-t` divider, and a `<slot/>` for `CardLink` rows.

### `CardLink.astro`

**Props:** `href: string`, `label: string`, `indicator?: string` (default: `'→'`)

A link row inside a `ProjectCard`. Applies hover highlight (`sky-50` / `sky-950`) via group classes.

### `GamesList.tsx` and `GameCard.tsx`

The searchable games catalog groups SVG game cards under Native, Godot, or Unity headings. Sections with no matching cards are hidden.

---

## Content Collection: `games`

Defined in `src/content/config.ts` with `type: 'data'`.

**Schema (`z.object`):**

| Field | Type | Description |
|---|---|---|
| `name` | `string` | Display name (e.g. `"Pong"`) |
| `engine` | `"Native" \| "Godot" \| "Unity"` | Game technology |
| `number` | `number` (int, positive) | Challenge entry number |
| `icon` | `string` | Game icon URL |
| `en`, `cs` | `{ genre, description, controls }` | Localized game details |
| `players` | `{ min: number, max: number }` | Supported player count or range |
| `platforms` | `string[]` | Supported platforms |
| `releaseDate` | `string` (ISO date, optional) | Game release date |
| `webBuilds` | `{ desktop?, mobile? }` | At least one build; each contains its runtime paths and viewport dimensions |
| `webBuilds.*.engineJs` | `string` | Godot runtime JS or Unity WebGL loader |
| `webBuilds.*.initJs` | `string` (Godot only) | Godot initialization script |
| `webBuilds.*.unityConfig` | `object` (Unity only) | Unity WebGL asset names and product metadata |

Each game is one JSON file at `src/content/games/{slug}.json`. The `slug` (file name without extension) is used as the URL path segment.

---

## Design System

### Colours

| Role | Light | Dark |
|---|---|---|
| Page background | `bg-white` | `dark:bg-gray-950` |
| Card background | `bg-gray-100` | `dark:bg-gray-900` |
| Card border | `border-gray-400` | `dark:border-gray-800` |
| Card border (hover) | `hover:border-sky-200` | `dark:hover:border-sky-800` |
| Primary heading | `text-gray-900` | `dark:text-gray-100` |
| Body / subtext | `text-gray-600` | `dark:text-gray-400` |
| Accent | `text-sky-600` / `text-sky-500` | `dark:text-sky-400` |
| Nav background | `bg-white/80` | `dark:bg-gray-950/80` |
| Nav border | `border-gray-300` | `dark:border-gray-800` |

Dark mode is toggled by adding/removing the `dark` class on `<html>`, persisted in `localStorage`.

### Typography

| Element | Classes |
|---|---|
| Page title (`<h1>`) | `text-4xl font-bold text-gray-900 dark:text-gray-100` |
| Section heading | `text-xl font-semibold text-gray-700 dark:text-gray-100` |
| Card title | `text-xl font-semibold` + hover accent colour via `group-hover:` |
| Paragraph / description | `text-lg text-gray-600 dark:text-gray-400` |
| Card description | `text-sm text-gray-600 dark:text-gray-400` |
| Badge text | `text-xs font-medium` |

---

## Bilingualism

Localized pages under `src/pages/[lang]/` use the `lang` route parameter. The language switcher in `Nav.astro` dynamically constructs the equivalent URL.

Rules:
- EN pages are served under `/en/` (e.g. `/en/games/`).
- CS pages are served under `/cs/` (e.g. `/cs/games/`).
- Both languages share the same page structure under `src/pages/[lang]/`.
- Content and structure are identical across languages; only visible text differs.
- Czech translations keep proper diacritics.
- No Astro built-in i18n routing is used — the manual page structure is simpler for this site's scale.

---

## 20 Games Challenge

The games page includes playable games, including entries from the 20 Games Challenge. Each game is grouped by its Native, Godot, or Unity engine. Game metadata, localized descriptions, and controls are read from each game's JSON file.

### Content structure

```
src/content/games/
└── {slug}.json        ← game details, localized description/controls, engine assets/config

public/games/
└── {slug}/
    ├── desktop/       ← Desktop runtime assets
    └── mobile/        ← Mobile runtime assets, when available
```

Each game’s `webBuilds` metadata points to the actual runtime paths.

### Individual game page layout

```
<header>           icon + title, followed by game parameters
[Description]      localized description from JSON
[Build tabs]       desktop/mobile tabs for available variants; selection stored in `?version=`
[Desktop panel]    localized controls and the desktop game window
[Mobile panel]     mobile game window without keyboard controls
[Fullscreen]       enlarge the loaded game with a minimize control
```

### Adding a new game

1. Export the game from Godot using the Web export template, or Unity using the Web - Desktop / Web - Mobile profile.
2. Run the matching importer from the project root:
   - Godot: `python3 scripts/import-godot.py`
   - Unity: `python3 scripts/import-unity.py`
3. Choose desktop or mobile when prompted. Run the importer again for the other variant if needed. Each import:
   - For Godot, discovers the engine `.js` from the export HTML and copies it with matching `.wasm`, `.pck`, and optional worklet/worker assets into `public/games/{slug}/{variant}/`
   - For Unity, discovers the loader and matching `.data`, `.framework.js`, and `.wasm` files, plus `StreamingAssets` when present, under `public/games/{slug}/{variant}/`
   - Creates `src/content/games/{slug}.json` with editable default metadata if it does not exist
4. Rebuild the Docker image to deploy: `docker compose --project-directory . -f config/docker-compose.yml up --build`

The game page is generated automatically by the `[lang]/games/[slug].astro` dynamic route — no manual HTML editing required.

---

## Adding a New Project Card

Edit `src/pages/index.astro` and `src/pages/cs/index.astro`. Add a `<ProjectCard>` component with the appropriate props and one or more `<CardLink>` rows inside it:

```astro
<ProjectCard title="My Project" year="2025" description="Short description.">
  <CardLink href="/my-project/" label="View project" />
  <CardLink href="https://github.com/…" label="GitHub ↗" />
</ProjectCard>
```

---

## Adding a New Standalone Page

1. Create `src/pages/{slug}/index.astro` using the `Base` layout:
   ```astro
   ---
   import Base from '../../layouts/Base.astro';
   ---
   <Base lang="en" title="Page Title">
     <!-- page content -->
   </Base>
   ```
2. Create `src/pages/cs/{slug}/index.astro` for the Czech version (set `lang="cs"`).
3. Add a `ProjectCard` or `CardLink` on the landing pages.

New page files under `src/pages/` are automatically picked up by Astro at build time.

---

## Development Workflow

```bash
# First time: install dependencies
bun install

# Local development server with hot-reload (http://localhost:4321)
bun run dev

# Build the SSR app locally (output in dist/)
bun run build

# Preview the dist/ build locally
bun run preview

# Full Docker build (develop profile) — same build as production
docker compose --project-directory . -f config/docker-compose.yml up --build

# Import a Godot web export or Unity Web - Desktop build
python3 scripts/import-godot.py
python3 scripts/import-unity.py
```

---

## Production Deployment

```bash
# Requires CF_TUNNEL_TOKEN in .env and COMPOSE_PROFILES=public
docker compose --project-directory . -f config/docker-compose.yml up --build -d
```

The `cloudflared` service establishes an outbound-only Cloudflare Tunnel to strachy.win — no inbound firewall ports need to be opened on the host.

---

## Testing

### Stack

The test suite uses **Playwright** (the core browser-automation library, not `@playwright/test`) as the browser driver, called from within **bun:test** (Bun's built-in Jest-compatible test runner). This means the entire suite — unit tests, browser tests, and E2E flows — is run with a single command:

```bash
bunx playwright install chromium  # download browser binaries (once)
bun run build                     # produce dist/
bun test                          # run all tests
```

A `bunfig.toml` at the project root configures bun:test:
- **Timeout**: 30 000 ms per test (covers browser navigation).
- **Preload**: `tests/setup.ts` is injected before any test file; it spawns `astro preview` on port **4322** and launches a shared Chromium instance. Both are torn down via a global `afterAll`. If the `BASE_URL` environment variable is set, the server step is skipped (useful for testing against a dev server or production).

### File structure

```
tests/
├── setup.ts              # Preloaded: global server + browser lifecycle
├── helpers.ts            # BASE_URL constant, newPage() factory
├── content.test.ts       # Unit: validates every game JSON against the schema
├── redirects.test.ts     # Redirect chain (/, legacy game routes, dynamic slug) + 404
├── ui.test.ts            # Dark mode toggle, localStorage persistence, lang-switcher hrefs, footer year, aria-labels
├── navigation.test.ts    # Click-through flows (home → list → game → back → lang switch)
└── pages/
    ├── en-home.test.ts         # /en/
    ├── cs-home.test.ts         # /cs/
    ├── en-games-list.test.ts   # /en/games/
    ├── cs-games-list.test.ts   # /cs/games/
    ├── en-pong.test.ts         # /en/games/pong/
    └── cs-pong.test.ts         # /cs/games/pong/
```

### Test coverage

| File | What is tested |
|---|---|
| `content.test.ts` | Schema types, positive integers, non-empty strings, array fields, viewport dimensions |
| `pages/en-home.test.ts` | `lang`, title, meta description, h1, 5 cards, WIP badge, links, nav state, footer text |
| `pages/cs-home.test.ts` | Same as EN home but in Czech |
| `pages/en-games-list.test.ts` | Title, h1, Godot section, Pong card/icon, navbar order, search filtering |
| `pages/cs-games-list.test.ts` | Same in Czech, including the Pong page's games back link |
| `pages/en-pong.test.ts` | Title, h1, About/Controls headings, trivia, control list items, canvas dimensions, script srcs, back link, game-wrapper style |
| `pages/cs-pong.test.ts` | Same in Czech (O hře / Ovládání headings, Czech control text) |
| `redirects.test.ts` | `/` → `/en/`, legacy `/20-games-challenge/` routes redirect to `/games/`, unknown route → 404 |
| `ui.test.ts` | Dark mode add/remove, localStorage persistence across navigation, lang-switcher href patching on all 6 routes, footer year, aria-labels |
| `navigation.test.ts` | Home → project → game page → games list → language switches |

### CI

Tests run in a dedicated **`test`** GitHub Actions job (parallel to `build`) using `mcr.microsoft.com/playwright:v1.60.0-noble` as the container image. Browsers are pre-installed in that image; no `playwright install` step is required. The image version must be kept in sync with the `playwright` package version in `package.json`.

### Adding tests for a new game

When a new game is added via either game importer:

1. Copy `tests/pages/en-pong.test.ts` → `tests/pages/en-{slug}.test.ts` and update the URL, title, trivia snippet, control strings, and canvas dimensions.
2. Copy `tests/pages/cs-pong.test.ts` → `tests/pages/cs-{slug}.test.ts` similarly.
3. `content.test.ts` already validates all files in `src/content/games/` — no changes needed there.
