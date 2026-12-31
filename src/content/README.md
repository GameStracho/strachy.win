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

The schema is defined in `config.ts` using Zod.

Each build contains its own engine script, optional Godot init script, optional Unity configuration, and viewport dimensions. At least one variant is required.

TypeScript will report a build-time error if any game JSON file violates this schema.

## Adding a new collection

1. Define the collection in `config.ts` with a Zod schema.
2. Create the data files in a new subdirectory (e.g. `src/content/posts/`).
3. Import and query the collection with `getCollection('name')` in any page.

For Godot web games, use [`scripts/import-godot.py`](../../scripts/README.md); for Unity Web - Desktop or Web - Mobile games, use [`scripts/import-unity.py`](../../scripts/README.md). Both importers create the engine-specific build data documented in [`games/README.md`](games/README.md).
