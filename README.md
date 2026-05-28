# strachy.win

Personal project hub and portfolio landing page — a clean, card-based site linking to all my subdomain projects.

[![Website](https://img.shields.io/website?url=https%3A%2F%2Fstrachy.win)](https://strachy.win)
![Astro](https://img.shields.io/badge/Astro-FF5D01?logo=astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![nginx](https://img.shields.io/badge/nginx-009639?logo=nginx&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)

## Features

- Available in **English** (`/en/`) and **Czech** (`/cs/`)
- **Light / dark mode** — follows system preference, toggleable with localStorage persistence
- **Astro components** — shared nav, footer, and layout shell across all pages
- Served by **nginx** in a minimal **Docker** Alpine container via a pre-built static site
- Optional **Cloudflare Tunnel** integration via Docker Compose profile
- CI/CD via **GitHub Actions** — validates build on every push and pull request

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Astro v5 (SSG) |
| Styling | Tailwind CSS v3 |
| Runtime / package manager | Bun |
| Web server | nginx (Alpine) |
| Containerisation | Docker + Docker Compose |
| Tunnel | Cloudflare Tunnel (`cloudflared`) |
| CI/CD | GitHub Actions |

## Project Structure

```
src/
├── layouts/
│   └── Base.astro               # Full page shell
├── components/                  # Shared components: Nav, Footer, ProjectCard, etc.
├── content/
│   └── games/                   # Content collection: one JSON per game
├── pages/
│   ├── en/                      # English pages (served at /en/)
│   └── cs/                      # Czech pages (served at /cs/)
└── styles/
    └── global.css               # Tailwind CSS entry point
public/
└── games/                       # Godot HTML5 export assets (one subdirectory per game)
```

Directory-level documentation:

| Directory | README |
|---|---|
| `src/` | [src/README.md](src/README.md) |
| `src/layouts/` | [src/layouts/README.md](src/layouts/README.md) |
| `src/components/` | [src/components/README.md](src/components/README.md) |
| `src/content/` | [src/content/README.md](src/content/README.md) |
| `src/content/games/` | [src/content/games/README.md](src/content/games/README.md) |
| `src/pages/` | [src/pages/README.md](src/pages/README.md) |
| `src/styles/` | [src/styles/README.md](src/styles/README.md) |
| `public/games/` | [public/games/README.md](public/games/README.md) |
| `scripts/` | [scripts/README.md](scripts/README.md) |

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
docker compose up --build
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
> For Docker: `docker compose up --build` to rebuild the image.


## Configuration

All runtime settings are controlled through `.env` (copy from `.env.example`):

| Variable | Default | Description |
|---|---|---|
| `PORT` | `80` | Host port exposed by the nginx container |
| `COMPOSE_PROFILES` | `develop` | Active Docker Compose profile (`develop` or `public`) |
| `CF_TUNNEL_TOKEN` | — | Cloudflare Tunnel token (required for the `public` profile) |

## Docker Compose Profiles

| Profile | Services | Use case |
|---|---|---|
| `develop` | `nginx-dev` | Local development — serves the built image on a configurable port |
| `public` | `nginx` + `cloudflared` | Production deployment via Cloudflare Tunnel |

### Switching to the `public` profile

1. Create a tunnel at [Cloudflare Zero Trust](https://one.dash.cloudflare.com/) and copy the token.
2. Set in `.env`:
   ```
   COMPOSE_PROFILES=public
   CF_TUNNEL_TOKEN=<your token>
   ```
3. Run:
   ```bash
   docker compose up --build
   ```

## License

[GNU General Public License v3.0](./LICENSE)
