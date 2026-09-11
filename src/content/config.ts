import { defineCollection, z } from 'astro:content';

const gamesCollection = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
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
    date: z.date(),
  })
})

export const collections = {
  'games': gamesCollection,
  'blog': blogCollection,
};
