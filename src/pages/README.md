# src/pages/

File-based routing. Astro turns every `.astro` file here into a static HTML page in `dist/`. No nginx URL rewriting is needed.

See [`../README.md`](../README.md) for the overall `src/` overview, and [SPEC.md — Routing & URL Structure](../../SPEC.md#routing--url-structure) for the full URL table.

## Structure

```
pages/
├── index.astro                            # / (root)
└── [lang]/
    ├── index.astro                        # /{lang}/ (en, cs, etc.)
    ├── projects/
    │   └── [slug].astro                   # /{lang}/projects/{slug}/
    ├── blog/
    │   ├── index.astro                    # /{lang}/blog/
    │   └── [slug].astro                   # /{lang}/blog/{slug}/
    └── 20-games-challenge/
        ├── index.astro                    # /{lang}/20-games-challenge/
        └── [slug].astro                   # /{lang}/20-games-challenge/{slug}/
```

The `[lang]` folder is a dynamic segment that handles multiple languages. Content is differentiated by language based on the `lang` parameter.

## Dynamic routes

`[slug]/index.astro` uses `getStaticPaths()` driven by the `games` content collection. One HTML file is emitted per game at build time. Adding a new `src/content/games/{slug}.json` automatically produces two new pages (EN + CS) on the next build.

## Adding a new page

1. Create `src/pages/[lang]/{slug}/index.astro` using `Base.astro`:

   ```astro
   ---
   import Base from '../../../layouts/Base.astro';
   import { useTranslation } from '../../../i18n/utils';
   
   const { lang } = Astro.params;
   const translation = useTranslation(lang);
   ---
   <Base lang={lang} title="Page Title | strachy.win">
     <!-- content -->
   </Base>
   ```

2. Use `useTranslation()` to access translated strings for the current language.
3. Use template literals with the `lang` parameter to ensure links work correctly for all language versions.astro
```astro
<ProjectCard title="My Project" year="2025" description="Short description.">
  <CardLink href="/${lang}/my-project/" label="View project" />
</ProjectCard>
```

See [`../components/README.md`](../components/README.md) for component props.
