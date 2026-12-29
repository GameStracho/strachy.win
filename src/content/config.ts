import { defineCollection, z } from 'astro:content';

const gamesCollection = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    engine: z.enum(['Native', 'Godot', 'Unity']),
    number: z.number().int().positive(),
    engineJs: z.string(),
    triviaEn: z.string(),
    triviaCs: z.string(),
    controlsEn: z.array(z.string()),
    controlsCs: z.array(z.string()),
    viewportWidth: z.number().int().positive().default(1152),
    viewportHeight: z.number().int().positive().default(864),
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
