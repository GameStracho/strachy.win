# tests/

End-to-end and unit tests for strachy.win, using [Playwright](https://playwright.dev/) (core browser automation library) inside [bun:test](https://bun.sh/docs/cli/test) (Bun's built-in Jest-compatible test runner).

## Prerequisites

The site must be built before running browser tests, because `tests/setup.ts` starts `astro preview` which serves the `dist/` folder. Playwright browser binaries also need to be downloaded once (they are not included in the npm package):

```bash
bunx playwright install chromium
bun run build
```

## Running the tests

```bash
# Build + test in one shot
bunx playwright install chromium && bun run build && bun test

# Run against an already-running server (skips starting astro preview)
BASE_URL=http://localhost:4321 bun test

# Run a single file
bun test tests/content.test.ts

# Run the Playwright-only tests against the dev server on port 4321
bunx playwright test --config=config/playwright.config.ts
```

By default the test suite starts `astro preview` on port **4322** (separate from the dev server's 4321). Override with `BASE_URL`.
`bun test` only discovers tests in `tests/`; Playwright specs in `e2e/` run separately with `bunx playwright test --config=config/playwright.config.ts`.

## File structure

```
tests/
├── setup.ts                  # Preloaded globally: spawns astro preview, launches Chromium
├── helpers.ts                # BASE_URL constant, newPage() — creates an isolated browser context
├── content.test.ts           # Unit: JSON schema validation (no browser needed)
├── redirects.test.ts         # Redirect chain + 404 (Playwright + fetch)
├── ui.test.ts                # Dark mode toggle, lang-switcher hrefs, footer year, aria-labels
├── navigation.test.ts        # E2E click-through flows
└── pages/
    ├── en-home.test.ts       # /en/
    ├── en-project.test.ts    # /en/projects/20-games-challenge/
    ├── cs-project.test.ts    # /cs/projects/20-games-challenge/
    ├── en-games-list.test.ts # /en/20-games-challenge/
    ├── cs-games-list.test.ts # /cs/20-games-challenge/
    ├── en-pong.test.ts       # /en/20-games-challenge/pong/
    └── cs-pong.test.ts       # /cs/20-games-challenge/pong/

e2e/
└── lang-redirect.spec.ts     # Playwright tests for locale redirects

config/
├── astro.config.mjs          # Astro integrations and server settings
├── biome.jsonc               # Biome formatting and lint rules
├── Dockerfile                # Multi-stage Docker build
├── docker-compose.yml        # Docker Compose services and profiles
├── playwright.config.ts      # Playwright E2E configuration
└── tailwind.config.js        # Tailwind theme and content paths
```

## Coverage

| File | Scenarios covered |
|---|---|
| `content.test.ts` | `pong.json`: field types, positive integers, non-empty strings, string arrays, viewport dimensions |
| `pages/en-home.test.ts` | `lang`, title, meta description, single h1, project cards, Active badge placement, card links, nav active state, no back link, footer text |
| `pages/cs-home.test.ts` | Same as EN home in Czech |
| `pages/en-project.test.ts` | Title with emoji, h1, Year/Active badge, tech stack badges with icons, project links, back link, screenshot gallery |
| `pages/cs-project.test.ts` | Same as EN project page in Czech |
| `pages/en-games-list.test.ts` | Title, h1, h2 = "Games", back link href + label, Pong row text + href |
| `pages/cs-games-list.test.ts` | Same in Czech (h2 = "Hry", back label = "Projekty") |
| `pages/en-pong.test.ts` | Title, h1, About/Controls headings, trivia text, control list items, canvas dimensions, game script srcs, back link, `#game-wrapper` inline style |
| `pages/cs-pong.test.ts` | Same in Czech (O hře / Ovládání, Czech control text) |
| `redirects.test.ts` | `/` → `/en/`, `/20-games-challenge/` → `/en/20-games-challenge/`, `/20-games-challenge/pong/` → `/en/20-games-challenge/pong/`, unknown route → HTTP 404 |
| `ui.test.ts` | Dark class absent on fresh load; toggle adds dark + localStorage; toggle twice reverts; dark persists across navigation; lang-switcher `href` patched correctly on all 6 routes; footer year; toggle `aria-label` in EN and CS |
| `navigation.test.ts` | Home → games list (click); games list → Pong (click); Pong → back to list; list → back to home; EN ↔ CS via nav lang link |

## Adding tests for a new game

When `scripts/new_game.py` adds a game with slug `{slug}`:

1. Copy `tests/pages/en-pong.test.ts` → `tests/pages/en-{slug}.test.ts`.
   - Update the `page.goto` URL.
   - Update title, h1, trivia snippet, control strings, canvas dimensions.
2. Copy `tests/pages/cs-pong.test.ts` → `tests/pages/cs-{slug}.test.ts` similarly.
3. `content.test.ts` validates all JSON files automatically — no changes needed.

## Configuration

Bun test settings are in `bunfig.toml` at the project root:

```toml
[test]
timeout = 30000                    # 30 s per test (covers browser navigation)
preload = ["./tests/setup.ts"]     # global server + browser setup
```
