import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const stage = z.object({
  level: z.enum(['yes', 'partly', 'no']),
  note: z.string(),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    /** Used for the meta description and the project list. */
    summary: z.string().max(200),
    order: z.number(),
    category: z.string(),
    role: z.string(),
    period: z.string(),
    stack: z.array(z.string()),
    links: z.array(z.object({ label: z.string(), url: z.url() })),
    /** Shown in place of links when the source cannot be public. */
    accessNote: z.string().optional(),
    stages: z.object({
      implemented: stage,
      tested: stage,
      verified: stage,
      production: stage,
    }),
    flow: z.object({
      caption: z.string(),
      steps: z.array(z.object({ name: z.string(), detail: z.string() })),
    }),
    chart: z.enum(['deeptraffic-coverage']).optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
  schema: z.object({ title: z.string(), description: z.string() }),
});

export const collections = { projects, pages };
