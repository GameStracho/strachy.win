# src/layouts/

Page layout shells. Every page in the project renders inside one of these layouts.

See [`../README.md`](../README.md) for the overall `src/` overview, and [SPEC.md — Astro Layout](../../SPEC.md#astro-layout) for the full prop reference.

## `Base.astro`

The single layout used by every page. It renders the full HTML document including `<head>`, `<Nav>`, `<main>`, and `<Footer>`.

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `lang` | `'en' \| 'cs'` | — | Sets `<html lang>` and forwards the locale to `Nav` and `Footer` |
| `title` | `string` | `'strachy.win'` | `<title>` element |
| `description` | `string` | Locale-aware tagline | `<meta name="description">` |
| `backHref` | `string` | — | When set, renders a `← back` link at the top of `<main>` |
| `backLabel` | `string` | — | Text for the back link |

### Named slot

- **`head`** — inject additional `<meta>` or `<link>` tags into `<head>` from a page.

### Dark mode flash prevention

An `is:inline` script in `<head>` reads `localStorage` before the first paint and adds the `dark` class to `<html>` if needed, preventing a flash of unstyled (light) content on page load.

### Usage example

```astro
---
import Base from '../../layouts/Base.astro';
---
<Base lang="en" title="My Page | strachy.win" backHref="/en/" backLabel="Projects">
  <Fragment slot="head">
    <meta property="og:image" content="/og.png" />
  </Fragment>

  <h1>My Page</h1>
</Base>
```
