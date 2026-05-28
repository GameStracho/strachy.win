# strachy.win — Project Specification

Personal project portfolio hub, served at **strachy.win**.  
Static site with bilingual support (English / Czech), dark mode, and embedded Godot games.  
Built with Astro (SSG) and Tailwind CSS.

---

## Technology Stack

| Layer | Tool | Version |
|---|---|---|
| Framework | Astro (SSG) | v5.x |
| React integration | @astrojs/react | v4.x |
| Tailwind integration | @astrojs/tailwind | v5.x |
| Styling | Tailwind CSS | v3.4.x |
| Package manager / build runner | Bun | v1.3.x |
| Web server | nginx | alpine (latest) |
| Containerisation | Docker + Docker Compose | v2 |
| Public tunnel | Cloudflare Tunnel (`cloudflared`) | latest |
| Game engine (games) | Godot Engine | 4.x (HTML5 export) |
| Generator script | Python | 3 (stdlib only) |

Tailwind CSS class usage is scanned from `.astro`, `.html`, `.ts`, and `.tsx` files.  
There is no JavaScript framework used at runtime — all interactivity (dark mode toggle, language switch) is vanilla JS written inline in Astro components.  
React (`@astrojs/react`) is registered as an integration and reserved for future interactive islands.

---

## Repository Layout

```
StrachyDotWin/
├── astro.config.mjs         # Astro configuration (integrations, dev server headers)
├── Dockerfile               # Multi-stage: Bun+Astro builder → nginx
├── docker-compose.yml       # develop and public profiles
├── nginx.conf               # nginx server block (COOP/COEP headers)
├── package.json             # Scripts: dev, build, preview
├── tailwind.config.js       # Tailwind config (darkMode: class, content: src/**/*.{astro,html,ts,tsx})
├── .env                     # Local config (gitignored) — see .env.example
├── .env.example             # Template for .env
├── .dockerignore            # Excludes .astro/, dist/, node_modules, .git, .env
├── scripts/
│   └── new_game.py          # Interactive generator: Godot export → content JSON + init.js
├── public/
│   └── games/               # Godot HTML5 export assets, one subdirectory per game
│       └── {slug}/          # e.g. pong/ — .js, .wasm, .pck, init.js, …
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
    │   └── GameListRow.astro # Ordered game list entry on the challenge hub page
    ├── content/
    │   ├── config.ts         # Astro content collection schema (games)
    │   └── games/            # One JSON file per game (content collection entries)
    │       └── {slug}.json   # e.g. pong.json
    └── pages/
        ├── en/
        │   ├── index.astro                    # EN landing page
        │   └── 20-games-challenge/
        │       ├── index.astro                # EN challenge hub (game list)
        │       └── [slug]/
        │           └── index.astro            # EN dynamic game page
        └── cs/
            ├── index.astro                    # CS landing page
            └── 20-games-challenge/
                ├── index.astro                # CS challenge hub
                └── [slug]/
                    └── index.astro            # CS dynamic game page
```

---

## Docker Services

Docker Compose uses **profiles** to separate the development and production environments.

### `develop` profile

```
docker compose --profile develop up --build
# or with COMPOSE_PROFILES=develop in .env:
docker compose up --build
```

| Service | Image | Purpose |
|---|---|---|
| `nginx-dev` | Built from `Dockerfile` | Serves the fully built static site on a configurable host port |

The static site is compiled during `docker build` (Astro runs in the Dockerfile builder stage). There is no live-reload mechanism inside Docker. Any change requires `docker compose up --build` to rebuild the image.

### `public` profile

```
docker compose --profile public up --build
```

| Service | Image | Purpose |
|---|---|---|
| `nginx` | Built from `Dockerfile` | Production nginx; CSS baked into image at build time |
| `cloudflared` | `cloudflare/cloudflared:latest` | Cloudflare Tunnel — exposes `nginx` to strachy.win without opening firewall ports |

### Environment variables (`.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `80` | Host port for `nginx-dev` |
| `COMPOSE_PROFILES` | `public` | Active Docker Compose profile |
| `CF_TUNNEL_TOKEN` | — | Cloudflare Tunnel token (required for `public` profile) |

---

## Build Pipeline

```
src/styles/global.css
      │  Astro + @astrojs/tailwind wires Tailwind into the build
      │  Tailwind scans src/**/*.{astro,html,ts,tsx} for used class names
      ▼
astro build  (Bun as runner)
      │
      ▼
dist/            ──(Dockerfile Stage 2)──►  /usr/share/nginx/html/
  en/index.html
  en/20-games-challenge/index.html
  en/20-games-challenge/{slug}/index.html
  cs/index.html
  cs/20-games-challenge/index.html
  cs/20-games-challenge/{slug}/index.html
  _astro/          (hashed JS/CSS bundles)
```

Scripts in `package.json`:

| Script | Command | Use |
|---|---|---|
| `bun run dev` | `astro dev` | Local development server with hot-reload and COOP/COEP headers |
| `bun run build` | `astro build` | Production static build; invoked automatically by the Dockerfile |
| `bun run preview` | `astro preview` | Preview the `dist/` output locally |

`bun run dev` starts Astro's built-in dev server (default port 4321) with COOP/COEP headers configured in `astro.config.mjs`. The static output in `dist/` does not need to be committed.

---

## Routing & URL Structure

Astro's file-based routing under `src/pages/` directly produces the desired URL structure. No nginx rewriting is required.

| URL | Source file |
|---|---|
| `/en/` | `src/pages/en/index.astro` |
| `/en/20-games-challenge/` | `src/pages/en/20-games-challenge/index.astro` |
| `/en/20-games-challenge/{slug}/` | `src/pages/en/20-games-challenge/[slug]/index.astro` |
| `/cs/` | `src/pages/cs/index.astro` |
| `/cs/20-games-challenge/` | `src/pages/cs/20-games-challenge/index.astro` |
| `/cs/20-games-challenge/{slug}/` | `src/pages/cs/20-games-challenge/[slug]/index.astro` |
| `/games/{slug}/…` | `public/games/{slug}/…` (served verbatim from `public/`) |

Dynamic game pages use `getStaticPaths()` driven by the `games` content collection, so one static HTML file is emitted per game at build time.

---

## Astro Layout

Every page uses `src/layouts/Base.astro` as its layout shell.

**Props:**

| Prop | Type | Default | Description |
|---|---|---|---|
| `lang` | `'en' \| 'cs'` | — | Sets `<html lang>` and determines which locale components render |
| `title` | `string` | `'strachy.win'` | `<title>` element content |
| `description` | `string` | site tagline | `<meta name="description">` content |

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

### `GameListRow.astro`

**Props:** `number: number`, `name: string`, `href: string`

A `<li><a>` list entry for the challenge hub page, rendering `#{number} – {name}` with an `→` arrow.

---

## Content Collection: `games`

Defined in `src/content/config.ts` with `type: 'data'`.

**Schema (`z.object`):**

| Field | Type | Description |
|---|---|---|
| `name` | `string` | Display name (e.g. `"Pong"`) |
| `number` | `number` (int, positive) | Challenge entry number |
| `engineJs` | `string` | Filename of the Godot Engine JS file (e.g. `"pong.js"`) |
| `triviaEn` | `string` | About / trivia paragraph (English) |
| `triviaCs` | `string` | About / trivia paragraph (Czech) |
| `controlsEn` | `string` | Controls description (English) |
| `controlsCs` | `string` | Controls description (Czech) |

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

Every page under `src/pages/` has an exact Czech counterpart under `src/pages/cs/`. The language switcher in `Nav.astro` dynamically constructs the equivalent URL.

Rules:
- EN pages are served under `/en/` (e.g. `/en/20-games-challenge/`).
- CS pages are served under `/cs/` (e.g. `/cs/20-games-challenge/`).
- `src/pages/en/` and `src/pages/cs/` mirror each other exactly in structure.
- Content and structure are identical across languages; only visible text differs.
- Czech translations keep proper diacritics.
- No Astro built-in i18n routing is used — the manual page structure is simpler for this site's scale.

---

## 20 Games Challenge

A dedicated subsite documenting participation in the 20 Games Challenge. Each entry is a classic game remade in Godot Engine (HTML5 export).

### Content structure

```
src/content/games/
└── {slug}.json        ← game metadata (name, number, trivia, controls, engineJs)

public/games/
└── {slug}/
    ├── {engine}.js    ← Godot Engine JavaScript
    ├── {game}.wasm    ← WebAssembly binary
    ├── {game}.pck     ← Godot resource pack
    └── init.js        ← Engine initialisation script (canvasResizePolicy: 0)
```

### Individual game page layout

```
<h1> Game name

[About section]    <p> trivia paragraph

[Game section]     styled container (rounded-2xl border bg-black overflow-hidden)
                     <canvas id="canvas" style="width:800px;height:600px;">
                   <script src="/games/{slug}/{engineJs}">
                   <script src="/games/{slug}/init.js">

[Controls section] <p> controls description
```

### Adding a new game

1. Export the game from Godot as **HTML5** (Web export template).
2. Run `python3 scripts/new_game.py` from the project root and follow the prompts.
3. The script:
   - Copies game assets (`.js`, `.wasm`, `.pck`, etc.) to `public/games/{slug}/`
   - Writes the patched Engine init script to `public/games/{slug}/init.js`
   - Creates `src/content/games/{slug}.json` with all metadata
4. Rebuild the Docker image to deploy: `docker compose up --build`

The game page is generated automatically by the `[slug]/index.astro` dynamic route — no manual HTML editing required.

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

# Build the static site locally (output in dist/)
bun run build

# Preview the dist/ build locally
bun run preview

# Full Docker build (develop profile) — same build as production
docker compose up --build

# Generate a new game content entry
python3 scripts/new_game.py
```

---

## Production Deployment

```bash
# Requires CF_TUNNEL_TOKEN in .env and COMPOSE_PROFILES=public
docker compose up --build -d
```

The `cloudflared` service establishes an outbound-only Cloudflare Tunnel to strachy.win — no inbound firewall ports need to be opened on the host.
