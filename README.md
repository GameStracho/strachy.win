# strachy.win

Personal project hub and portfolio landing page — a clean, card-based site linking to all my subdomain projects.

[![CI](https://github.com/strachy/StrachyDotWin/actions/workflows/ci.yml/badge.svg)](https://github.com/strachy/StrachyDotWin/actions/workflows/ci.yml)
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
│   ├── en/           # English SSI partials (head.html, nav.html, footer.html)
│   └── cs/           # Czech SSI partials
├── cs/
│   └── index.html    # Czech hub page
└── index.html        # English hub page (default)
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

### How CSS live-reload works (develop profile)

The `develop` profile starts two containers:

| Container | Role |
|---|---|
| `nginx-dev` | Serves static files; reads CSS from the shared `compiled-css` Docker volume |
| `css-watcher` | Runs `oven/bun:1-alpine`; installs deps and runs the Tailwind watcher, writing output CSS into the same `compiled-css` volume |

On startup the watcher produces the initial CSS. From that point on, any change to an HTML file in `src/` causes the watcher to recompile and overwrite the CSS in the shared volume — nginx picks up the new file on the next request, no container rebuild needed.

> **HTML changes** are served immediately (nginx reads from the image's file system).
> **Tailwind class changes** in HTML trigger an automatic CSS rebuild by `css-watcher`.
> **nginx.conf / Dockerfile changes** require `docker compose up --build` to rebuild the image.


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
| `develop` | `nginx-dev` + `css-watcher` | Local development with live CSS reload |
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
