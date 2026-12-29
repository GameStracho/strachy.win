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
    engine: z.enum(['Native', 'Godot', 'Unity']),
    number: z.number().int().positive(),
    icon: z.string(),
    genre: z.object({ en: z.string(), cs: z.string() }),
    players: z.object({ min: z.number().int().positive(), max: z.number().int().positive() }),
    platforms: z.array(z.string()),
    releaseDate: z.string().optional(),
    engineJs: z.string(),
    initJs: z.string().default('init.js'),
    unityConfig: z.object({
      dataFile: z.string(),
      frameworkFile: z.string(),
      wasmFile: z.string(),
      streamingAssetsDir: z.string().default('StreamingAssets'),
      companyName: z.string(),
      productName: z.string(),
      productVersion: z.string(),
    }).optional(),
    triviaEn: z.string(),
    triviaCs: z.string(),
    controlsEn: z.array(z.string()),
    controlsCs: z.array(z.string()),
    viewportWidth: z.number().int().positive().default(1152),
    viewportHeight: z.number().int().positive().default(864),
  }),
});
```

TypeScript will report a build-time error if any game JSON file violates this schema.

## Adding a new collection

1. Define the collection in `config.ts` with a Zod schema.
2. Create the data files in a new subdirectory (e.g. `src/content/posts/`).
3. Import and query the collection with `getCollection('name')` in any page.

For Godot HTML5 games, use the [`scripts/new_game.py`](../../scripts/README.md) generator. Unity entries must include the fields documented in [`games/README.md`](games/README.md).
