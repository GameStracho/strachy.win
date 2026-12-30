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
    icon: z.string().min(1),
    en: z.object({
      genre: z.string().min(1),
      description: z.string(),
      controls: z.array(z.string()),
    }),
    cs: z.object({
      genre: z.string().min(1),
      description: z.string(),
      controls: z.array(z.string()),
    }),
    players: z.object({ min: z.number().int().positive(), max: z.number().int().positive() }),
    platforms: z.array(z.string().min(1)).min(1),
    releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    engineJs: z.string(),
    initJs: z.string().default('init.js'),
    unityConfig: z.object({
      dataFile: z.string().min(1),
      frameworkFile: z.string().min(1),
      wasmFile: z.string().min(1),
      streamingAssetsDir: z.string().default('StreamingAssets'),
      companyName: z.string(),
      productName: z.string(),
      productVersion: z.string(),
    }).optional(),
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

For Godot web games, use [`scripts/import-godot.py`](../../scripts/README.md); for Unity Web - Desktop games, use [`scripts/import-unity.py`](../../scripts/README.md). Both importers create the engine-specific fields documented in [`games/README.md`](games/README.md).
