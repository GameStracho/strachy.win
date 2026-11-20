# src/styles/

Global CSS for the site. There is only one file here — everything is driven by Tailwind utility classes applied directly in `.astro` components.

See [`../README.md`](../README.md) for the overall `src/` overview, and [SPEC.md — Design System](../../SPEC.md#design-system) for the full colour and typography token reference.

## `global.css`

The Tailwind CSS entry point. It contains only the three Tailwind directives:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

`@astrojs/tailwind` wires this file into Astro's build pipeline. Tailwind scans the files listed in [`config/tailwind.config.js`](../../config/tailwind.config.js) for used class names and purges everything else in production.

## Tailwind configuration

See [`config/tailwind.config.js`](../../config/tailwind.config.js):

- **`darkMode: 'class'`** — dark mode is activated by adding the `dark` class to `<html>` (managed by `Nav.astro`).
- **Content paths:** `./src/**/*.{astro,html,ts,tsx}` — all source files are scanned for class names.

## Adding custom styles

Prefer Tailwind utility classes in `.astro` files. Only add CSS here when utilities are insufficient (e.g. complex animations or third-party component overrides).
