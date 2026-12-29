# src/i18n/

Internationalization (i18n) setup for multi-language support. Currently supports English (`en`) and Czech (`cs`).

## Structure

```
i18n/
├── utils.ts
├── en/
│   ├── index.json                         # Global/home page strings
│   ├── 20-games-challenge.json            # Challenge overview strings
│   └── games/
│       ├── index.json                     # Games page and shared game strings
│       └── {slug}.json                    # Game-specific strings (e.g., pong.json)
└── cs/
    ├── index.json
    ├── 20-games-challenge.json
    └── games/
        ├── index.json
        └── {slug}.json
```

Both `en/` and `cs/` have identical directory structures — only content differs.

## How it works

The `utils.ts` file uses Vite's `import.meta.glob()` to:

1. **Load all JSON files** from `en/` and `cs/` directories at build time
2. **Flatten the folder structure** into dot-notation keys:
   - `en/index.json` → keys like `index.title`, `index.description`
   - `en/games/pong.json` → keys like `games.pong.trivia`, `games.pong.controls`
3. **Build language dictionaries** where English serves as a fallback
4. **Export `useTranslations(lang)`** — a function that returns a translator

## Usage in Astro

```astro
---
import { useTranslations } from '../../i18n/utils';

const { lang } = Astro.params; // "en" or "cs"
const translate = useTranslations(lang);
---

<h1>{translate('index.title')}</h1>
<p>{translate('index.description')}</p>
```

If a translation key is missing in the requested language, it automatically falls back to English.

## Adding a new translation

1. **Create the JSON file** in both language folders with the same key structure:
   - `src/i18n/en/pages/my-page.json`
   - `src/i18n/cs/pages/my-page.json`

2. **Define your strings** as flat key-value pairs:
   ```json
   {
     "title": "My Page",
     "description": "Page description"
   }
   ```

3. **Use in your Astro component**:
   ```astro
   {translate('pages.my-page.title')}
   {translate('pages.my-page.description')}
   ```

The key prefix is automatically derived from the folder path and filename (with `/` replaced by `.`).

## Adding a new language

1. Create a new folder `src/i18n/{lang-code}/` (e.g., `src/i18n/de/`)
2. Mirror the entire folder structure from `en/`
3. Add the language import and merge call in `utils.ts`:
   ```typescript
   const deFiles = import.meta.glob('./de/**/*.json', { eager: true });
   const deDict: Record<string, any> = {};
   mergeFiles(deFiles, deDict, 'de');
   const languages = { en: enDict, cs: csDict, de: deDict };
   ```
4. Update page routing in `src/pages/[lang]/` to handle the new language code
5. Add i18n strings for all existing pages

## Key naming conventions

- Use **lowercase** with **hyphens** for file and key names: `my-key`, `my-file.json`
- Use **dot notation** in the key prefix to reflect folder structure
- Keep keys **semantic**: `index.title` not `index.page_heading_1`
- Group related strings in the same file: all game-specific strings in `games/{slug}.json`

## Fallback behavior

When a translation is missing:
1. Check the requested language's dictionary
2. Fall back to English if not found
3. Return the key itself as a last resort

This ensures the app never breaks due to missing translations, though missing keys should be fixed before production.
