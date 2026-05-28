# src/pages/

File-based routing. Astro turns every `.astro` file here into a static HTML page in `dist/`. No nginx URL rewriting is needed.

See [`../README.md`](../README.md) for the overall `src/` overview, and [SPEC.md — Routing & URL Structure](../../SPEC.md#routing--url-structure) for the full URL table.

## Structure

```
pages/
├── en/
│   ├── index.astro                        # /en/
│   └── 20-games-challenge/
│       ├── index.astro                    # /en/20-games-challenge/
│       └── [slug]/
│           └── index.astro               # /en/20-games-challenge/{slug}/
└── cs/
    ├── index.astro                        # /cs/
    └── 20-games-challenge/
        ├── index.astro                    # /cs/20-games-challenge/
        └── [slug]/
            └── index.astro               # /cs/20-games-challenge/{slug}/
```

The `en/` and `cs/` trees are **exact mirrors** — same routes, same structure, only visible text differs.

## Dynamic routes

`[slug]/index.astro` uses `getStaticPaths()` driven by the `games` content collection. One HTML file is emitted per game at build time. Adding a new `src/content/games/{slug}.json` automatically produces two new pages (EN + CS) on the next build.

## Adding a new page

1. Create `src/pages/en/{slug}/index.astro` using `Base.astro`:

   ```astro
   ---
   import Base from '../../../layouts/Base.astro';
   ---
   <Base lang="en" title="Page Title | strachy.win">
     <!-- content -->
   </Base>
   ```

2. Create `src/pages/cs/{slug}/index.astro` with `lang="cs"` and Czech text.
3. Optionally add a `<ProjectCard>` or `<CardLink>` on both landing pages.

## Adding a project card to the landing page

Edit `pages/en/index.astro` **and** `pages/cs/index.astro`:

```astro
<ProjectCard title="My Project" year="2025" description="Short description.">
  <CardLink href="/en/my-project/" label="View project" />
</ProjectCard>
```

See [`../components/README.md`](../components/README.md) for component props.
