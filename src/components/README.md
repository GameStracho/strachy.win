# src/components/

Shared Astro components used across all pages. All components are server-rendered at build time — there is no client-side framework (React islands are reserved for future use).

See the [component documentation in SPEC.md](../../SPEC.md#components) for prop tables and design details.

## Component catalogue

### `Base.astro` *(in [`../layouts/`](../layouts/README.md))*

The full-page shell. Every page wraps its content in this layout.

---

### `Nav.astro`

Sticky top navigation bar.

**Props:** `lang: 'en' | 'cs'`

- Logo links to `/en/` or `/cs/` depending on `lang`.
- Uses the reusable `LanguageSwitch.astro` component to preserve the current path across locales.
- Dark-mode toggle calls `toggleTheme()` (also defined inline) and persists the preference in `localStorage`.

### `LanguageSwitch.astro`

Reusable language switch button with a sliding indicator.

**Props:** `lang: 'en' | 'cs'`

- Switches between English and Czech while preserving the current path, query, and hash.

---

### `Footer.astro`

Minimal copyright footer.

**Props:** `lang: 'en' | 'cs'`

- Renders a localised copyright line.
- Year is set at runtime with `new Date().getFullYear()`.

---

### `ProjectCard.astro`

Card article used on the landing pages to showcase a project.

**Props:**

| Prop | Type | Required | Description |
|---|---|---|---|
| `title` | `string` | ✓ | Card heading |
| `year` | `string` | ✓ | Badge shown next to the title |
| `description` | `string` | ✓ | Short paragraph describing the project |
| `wip` | `boolean` | — | Shows a "WIP" badge when `true` |

Accepts a `<slot/>` for any number of `<CardLink>` rows below the description.

---

### `CardLink.astro`

A single link row inside a `ProjectCard`.

**Props:**

| Prop | Type | Required | Description |
|---|---|---|---|
| `href` | `string` | ✓ | Link destination |
| `label` | `string` | ✓ | Visible link text |
| `indicator` | `string` | — | Right-side indicator text (defaults to `→`) |

---

### `GameListRow.astro`

Ordered list entry on the 20 Games Challenge hub page.

**Props:**

| Prop | Type | Required | Description |
|---|---|---|---|
| `number` | `number` | ✓ | Challenge entry number |
| `name` | `string` | ✓ | Game display name |
| `href` | `string` | ✓ | Link to the game page |

Renders as `#{number} – {name} →`.

## Design tokens

All components follow the colour and typography tokens defined in the [Design System section of SPEC.md](../../SPEC.md#design-system). Dark mode is controlled by the `dark` class on `<html>` (toggled by `Nav.astro`).
