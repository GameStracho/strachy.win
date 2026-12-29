# src/content/

Astro [Content Collections](https://docs.astro.build/en/guides/content-collections/) for structured, type-safe data.

See [`../README.md`](../README.md) for the overall `src/` overview, and [SPEC.md — Content Collection: games](../../SPEC.md#content-collection-games) for the full schema reference.

## Collections

| Collection | Type | Location |
|---|---|---|
| `games` | `data` | [`games/`](games/README.md) |
| `blog` | `content` | `blog/` |
| `projects` | `content` | `projects/` |

## Schema — `config.ts`

The schema is defined in `config.ts` using Zod:

```ts
const games = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    engine: z.enum(['Native', 'Godot', 'Unity']).default('Godot'),
    number: z.number().int().positive(),
    engineJs: z.string(),
    triviaEn: z.string(),
    triviaCs: z.string(),
    controlsEn: z.array(z.string()),
    controlsCs: z.array(z.string()),
  }),
});
```

TypeScript will report a build-time error if any game JSON file violates this schema.

## Adding a new collection

1. Define the collection in `config.ts` with a Zod schema.
2. Create the data files in a new subdirectory (e.g. `src/content/posts/`).
3. Import and query the collection with `getCollection('name')` in any page.

For games specifically, use the [`scripts/new_game.py`](../../scripts/README.md) generator instead of creating the JSON manually.
