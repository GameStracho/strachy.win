import { defineCollection, z } from 'astro:content';

const localizedGameInfo = z.object({
  genre: z.string().min(1),
  description: z.string(),
  controls: z.array(z.string()),
});

const gameBuild = z.object({
  engineJs: z.string().min(1),
  initJs: z.string().min(1).optional(),
  unityConfig: z
    .object({
      dataFile: z.string().min(1),
      frameworkFile: z.string().min(1),
      wasmFile: z.string().min(1),
      streamingAssetsDir: z.string().default('StreamingAssets'),
      companyName: z.string(),
      productName: z.string(),
      productVersion: z.string(),
    })
    .optional(),
  viewportWidth: z.number().int().positive().default(1152),
  viewportHeight: z.number().int().positive().default(864),
});

const gamesCollection = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    engine: z.enum(['Native', 'Godot', 'Unity']),
    number: z.number().int().positive(),
    icon: z.string().min(1),
    en: localizedGameInfo,
    cs: localizedGameInfo,
    players: z
      .object({
        min: z.number().int().positive(),
        max: z.number().int().positive(),
      })
      .refine(({ min, max }) => max >= min),
    platforms: z.array(z.string().min(1)).min(1),
    releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    webBuilds: z
      .object({
        desktop: gameBuild.optional(),
        mobile: gameBuild.optional(),
      })
      .refine(({ desktop, mobile }) => desktop !== undefined || mobile !== undefined, {
        message: 'At least one desktop or mobile web build is required.',
      }),
  }).superRefine((game, context) => {
    for (const [variant, build] of Object.entries(game.webBuilds)) {
      if (!build) continue;
      if (game.engine === 'Godot' && !build.initJs) {
        context.addIssue({
          code: 'custom',
          path: ['webBuilds', variant, 'initJs'],
          message: 'Godot builds require an initialization script.',
        });
      }
      if (game.engine === 'Unity' && !build.unityConfig) {
        context.addIssue({
          code: 'custom',
          path: ['webBuilds', variant, 'unityConfig'],
          message: 'Unity builds require a Unity WebGL configuration.',
        });
      }
    }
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
