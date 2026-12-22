import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const stage = z.object({
  level: z.enum(['yes', 'partly', 'no']),
  note: z.string(),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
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
      /** The page background. Every value is a class in global.css. */
      tone: z.enum(['mist', 'ink', 'white', 'sky']),
      /** The project's own diagram, from src/components/visuals/. */
      visual: z.enum(['ocr-scan', 'approval-gate', 'forecast-week', 'import-twice']).optional(),
      /** The 30-second version. */
      brief: z.object({ problem: z.string(), contribution: z.string(), result: z.string() }),
      stages: z.object({ implemented: stage, tested: stage, verified: stage, production: stage }),
      flow: z.object({
        caption: z.string(),
        steps: z.array(z.object({ name: z.string(), detail: z.string() })),
      }),
      /** Columns of parts, left to right. `check: true` marks where the system checks itself. */
      architecture: z.object({
        caption: z.string(),
        columns: z.array(
          z.object({
            name: z.string(),
            parts: z.array(z.object({ name: z.string(), detail: z.string(), check: z.boolean().default(false) })),
          }),
        ),
      }),
      evidence: z.array(z.object({ claim: z.string(), check: z.string(), result: z.string(), url: z.url().optional() })),
      shots: z.array(z.object({ src: image(), alt: z.string(), caption: z.string() })).default([]),
    }),
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
  schema: z.object({ title: z.string(), description: z.string() }),
});

export const collections = { projects, pages };
