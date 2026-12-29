# src/components/

Shared Astro components used across all pages. Components are server-rendered — there is no client-side framework (React islands are reserved for future use).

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

Card link article used on the landing pages to showcase a project.

**Props:**

| Prop | Type | Required | Description |
|---|---|---|---|
| `href` | `string` | ✓ | Target URL for the project page |
| `title` | `string` | ✓ | Card heading (includes emoji) |
| `year` | `string` | ✓ | Badge shown next to the title |
| `description` | `string` | ✓ | Short paragraph describing the project |
| `isActive` | `boolean` | — | Shows an "Active" badge when `true` |
| `techStack` | `Array<{ name: string; icon?: string }>` | — | Array of tech items rendered as badge icons |

---

### `TechBadge.astro`

A pill badge displaying a technology icon and name.

**Props:** `name: string`, `icon?: string`, `class?: string`

---

### `TechIcon.tsx`

React component rendering SVGs from `developer-icons` and custom built-in SVGs (Godot, OpenGL, .NET).

**Props:** `name?: string`, `size?: number`, `className?: string`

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

### `GamesList.tsx`

Searchable catalog of playable games grouped by engine.

**Props:** game summaries, search placeholder, and no-results message.

Renders sections with engine icons and hides sections that contain no search results.

### `GameCard.tsx`

A linked game card with an SVG icon and hover glow.

**Props:** `name: string`, `href: string`, `icon: string`

## Design tokens

All components follow the colour and typography tokens defined in the [Design System section of SPEC.md](../../SPEC.md#design-system). Dark mode is controlled by the `dark` class on `<html>` (toggled by `Nav.astro`).
