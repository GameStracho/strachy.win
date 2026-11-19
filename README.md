# strachy.win

Personal project hub and portfolio landing page — a clean, card-based site linking to all my subdomain projects.

[![Website](https://img.shields.io/website?url=https%3A%2F%2Fstrachy.win)](https://strachy.win)
![Astro](https://img.shields.io/badge/Astro-FF5D01?logo=astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)

## Features

- Available in **English** (`/en/`) and **Czech** (`/cs/`)
- **Light / dark mode** — follows system preference, toggleable with localStorage persistence
- **Astro components** — shared nav, footer, and layout shell across all pages
- Server-rendered by **Astro** with **Bun** in a minimal **Docker** Alpine container
- Optional **Cloudflare Tunnel** integration via Docker Compose profile
- CI/CD via **GitHub Actions** — validates build on every push and pull request
- Automated **E2E and unit testing** with Playwright + bun:test

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Astro v5 (SSR) |
| Styling | Tailwind CSS v3 |
| Runtime / package manager | Bun |
| Web server | Astro standalone server on Bun |
| Containerisation | Docker + Docker Compose |
| Tunnel | Cloudflare Tunnel (`cloudflared`) |
| CI/CD | GitHub Actions |
| Testing | Playwright + bun:test |

## Project Structure

```
src/
├── layouts/
│   └── Base.astro               # Full page shell
├── components/                  # Shared components: Nav, Footer, ProjectCard, etc.
├── content/
│   └── games/                   # Content collection: one JSON per game
├── i18n/                        # Page translations
│   ├── cs/                      # czech translations
│   └── en/                      # english translation
├── pages/
│   └── [lang]/                  # localized pages (served at /[lang]/)
└── styles/
    └── global.css               # Tailwind CSS entry point
public/
└── games/                       # Godot HTML5 export assets (one subdirectory per game)
tests/                           # Test suite — run with `bun test`
├── setup.ts / helpers.ts        # Global server + browser lifecycle
├── content.test.ts              # Schema unit tests
├── redirects.test.ts            # Redirect chain + 404
├── ui.test.ts                   # Dark mode, lang switcher, footer year
├── navigation.test.ts           # E2E click-through flows
└── pages/                       # Per-page browser tests (en/cs × home/games-list/pong)
bunfig.toml                      # Bun test configuration (timeout, preload)
config/                          # Astro, Biome, Tailwind, Playwright, and Docker configuration
```

Directory-level documentation:

| Directory | README |
|---|---|
| `src/` | [src/README.md](src/README.md) |
| `src/layouts/` | [src/layouts/README.md](src/layouts/README.md) |
| `src/components/` | [src/components/README.md](src/components/README.md) |
| `src/content/` | [src/content/README.md](src/content/README.md) |
| `src/content/games/` | [src/content/games/README.md](src/content/games/README.md) |
| `src/i18/` | [src/i18n/README.md](src/i18n/README.md) |
| `src/pages/` | [src/pages/README.md](src/pages/README.md) |
| `src/styles/` | [src/styles/README.md](src/styles/README.md) |
| `public/games/` | [public/games/README.md](public/games/README.md) |
| `scripts/` | [scripts/README.md](scripts/README.md) |
| `tests/` | [tests/README.md](tests/README.md) |

## Getting Started

### Prerequisites

- [Docker](https://www.docker.com/) with the Compose plugin

No other tools need to be installed locally — Bun and Astro run inside Docker.

### 1. Clone and configure

```bash
git clone https://github.com/strachy/StrachyDotWin.git
cd StrachyDotWin
cp .env.example .env
```

Edit `.env` as needed (see [Configuration](#configuration) below).

### 2. Start the server

```bash
docker compose --project-directory . -f config/docker-compose.yml up --build
```

The site is available at `http://localhost` (or the port you configured).

### Local development (optional)

For a faster iteration loop with hot-reload, run Astro's dev server directly:

```bash
bun install
bun run dev
# Visit http://localhost:4321/
```

> **Any change** to pages, components, or layout is picked up instantly by `bun run dev`.  
> For Docker: `docker compose --project-directory . -f config/docker-compose.yml up --build` to rebuild the image.


## Configuration

All runtime settings are controlled through `.env` (copy from `.env.example`):

| Variable | Default | Description |
|---|---|---|
| `PORT` | `80` | Host port exposed by the Astro container |
| `COMPOSE_PROFILES` | `develop` | Active Docker Compose profile (`develop` or `public`) |
| `CF_TUNNEL_TOKEN` | — | Cloudflare Tunnel token (required for the `public` profile) |

## Docker Compose Profiles

| Profile | Services | Use case |
|---|---|---|
| `develop` | `astro-dev` | Local development — serves the built image on a configurable port |
| `public` | `astro` + `cloudflared` | Production deployment via Cloudflare Tunnel |

### Switching to the `public` profile

1. Create a tunnel at [Cloudflare Zero Trust](https://one.dash.cloudflare.com/) and copy the token.
2. Set in `.env`:
   ```
   COMPOSE_PROFILES=public
   CF_TUNNEL_TOKEN=<your token>
   ```
3. Run:
   ```bash
   docker compose --project-directory . -f config/docker-compose.yml up --build
   ```

## License

[GNU General Public License v3.0](./LICENSE)

## Testing

The test suite covers all routes, redirects, JS interactions (dark mode, language switcher), and content schema validation. Tests are run with Bun's built-in test runner using Playwright for browser automation.

**Prerequisites:** browser binaries must be downloaded once, and the site must be built before running tests.

```bash
bunx playwright install chromium
bun run build
bun test
```

To run tests against an already-running server (e.g. `bun run dev` on port 4321):

```bash
BASE_URL=http://localhost:4321 bun test
```

See [tests/README.md](tests/README.md) for full details on test structure and how to add tests for new pages.
