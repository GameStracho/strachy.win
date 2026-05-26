# strachy.win

Personal project hub and portfolio landing page — a clean, card-based site linking to all my subdomain projects.

[![Website](https://img.shields.io/website?url=https%3A%2F%2Fstrachy.win)](https://strachy.win)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![nginx](https://img.shields.io/badge/nginx-009639?logo=nginx&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)

## Features

- Available in **English** (default, `/`) and **Czech** (`/cs/`)
- **Light / dark mode** — follows system preference, toggleable with localStorage persistence
- **SSI (Server Side Includes)** — shared nav, footer, and `<head>` partials across all pages
- Served by **nginx** in a minimal **Docker** Alpine container
- Optional **Cloudflare Tunnel** integration via Docker Compose profile
- CI/CD via **GitHub Actions** — validates build on every push and pull request

## Tech Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 with SSI |
| Styling | Tailwind CSS v3 (CLI build, minified) |
| Runtime / package manager | Bun |
| Web server | nginx (Alpine) |
| Containerisation | Docker + Docker Compose |
| Tunnel | Cloudflare Tunnel (`cloudflared`) |
| CI/CD | GitHub Actions |

## Project Structure

```
src/
├── includes/
│   ├── en/                   # English SSI partials (head.html, nav.html, footer.html)
│   └── cs/                   # Czech SSI partials
├── en/
│   ├── index.html            # English hub page (default, served at /)
│   └── 20-games-challenge/   # English challenge pages
├── cs/
│   ├── index.html            # Czech hub page (served at /cs/)
│   └── 20-games-challenge/   # Czech challenge pages
├── games/                    # Godot HTML5 export assets (one subdirectory per game)
└── css/
    └── input.css             # Tailwind CSS entry point
```

## Getting Started

### Prerequisites

- [Docker](https://www.docker.com/) with the Compose plugin

No other tools need to be installed locally — Bun and Tailwind CSS run inside Docker.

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

### CSS compilation

Tailwind CSS is compiled during the Docker image build (Dockerfile Stage 1). There is no live-reload mechanism — the built CSS is baked into the image.

> **Any change** requires `docker compose up --build` to rebuild the image and pick up the new content.
> **Adding new Tailwind utility classes** to HTML files also requires a rebuild so the CSS compiler can include them.

To build CSS locally without Docker (e.g. to check output before committing):

```bash
bun install
bun run build
```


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
