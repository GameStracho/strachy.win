import { defineCollection, z } from 'astro:content';

const games = defineCollection({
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

export const collections = { games };
