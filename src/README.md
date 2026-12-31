# src/

All Astro source code lives here. This directory is the input to `astro build` and is **not** served directly — the compiled output goes to `dist/`.

See the [full project specification](../SPEC.md) and the [root README](../README.md) for build and deployment instructions.

## Directory overview

| Directory | Purpose |
|---|---|
| [`layouts/`](layouts/README.md) | Full-page shell used by every route |
| [`components/`](components/README.md) | Shared UI components (Nav, Footer, cards, …) |
| [`content/`](content/README.md) | Astro content collections (game metadata JSON) |
| [`pages/`](pages/README.md) | File-based routes compiled to static HTML |
| [`styles/`](styles/README.md) | Tailwind CSS entry point |

## URL structure

Pages use the `[lang]` route segment to serve English and Czech pages.

```
/en/                              → pages/[lang]/index.astro
/en/games/                        → pages/[lang]/games/index.astro
/en/games/{slug}/                 → pages/[lang]/games/[slug].astro
/cs/                              → pages/[lang]/index.astro
/cs/games/                        → pages/[lang]/games/index.astro
/cs/games/{slug}/                 → pages/[lang]/games/[slug].astro
```

The former `/20-games-challenge/` routes redirect to `/games/` and preserve game slugs.

## Adding content

| Task | Where to look |
|---|---|
| Add a new project card | `pages/en/index.astro` **and** `pages/cs/index.astro` |
| Add a new game | Run `scripts/import-godot.py` or `scripts/import-unity.py` — see [`scripts/README.md`](../scripts/README.md) |
| Add a new standalone page | `pages/en/{slug}/index.astro` + `pages/cs/{slug}/index.astro` |
