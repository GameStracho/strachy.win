import { defineCollection, z } from 'astro:content';

const localizedGameInfo = z.object({
  genre: z.string(),
  description: z.string(),
  controls: z.array(z.string()),
});

const buildSchema = z.object({
  entryHtml: z.string(),
  viewportWidth: z.number().int().positive(),
  viewportHeight: z.number().int().positive(),
});

const gamesCollection = defineCollection({
    type: 'data',
    schema: z.object({
      name: z.string(),
      engine: z.enum(['Godot', 'Unity']),
      id: z.number().int().positive(),
      icon: z.string(),
      en: localizedGameInfo,
      cs: localizedGameInfo,
      players: z.object({
        min: z.number().int().positive(),
        max: z.number().int().positive(),
      }),
      platforms: z.array(z.string()),
      releaseDate: z.string().optional(),
      webBuilds: z
        .object({
          desktop: buildSchema.optional(),
          mobile: buildSchema.optional(),
        })
        .refine((builds) => Boolean(builds.desktop || builds.mobile), {
          message: 'At least one web build (desktop or mobile) is required.',
        }),
    }),
});

const blogCollection = defineCollection({
  type: 'content', // Folder of Markdown files
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.date(),
    updateDate: z.date().optional(),
    project: z.string(),
    postType: z.string(),
    tags: z.array(z.string()).default([]),
  }),
});

const projectsCollection = defineCollection({
  type: 'content', // Folder of Markdown files
  schema: z.object({
    title: z.string(),
    publishDate: z.date(),
    updateDate: z.date().optional(),
    description: z.string(),
    year: z.string(),
    isActive: z.boolean().default(false),
    order: z.number().int().default(0),
    techStack: z
      .array(
        z.object({
          name: z.string(),
          icon: z.string().optional(),
        })
      )
      .default([]),
    links: z
      .array(
        z.object({
          label: z.string(),
          url: z.string(),
          indicator: z.string().optional(),
          blank: z.boolean().default(false),
        })
      )
      .default([]),
    screenshots: z
      .array(
        z.object({
          src: z.string(),
          alt: z.string().optional(),
        })
      )
      .default([]),
  }),
});

export const collections = {
  games: gamesCollection,
  blog: blogCollection,
  projects: projectsCollection,
};
