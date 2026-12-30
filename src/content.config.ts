import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { projectSchema } from './content/schema';

// The file name becomes the address: projects/ocr-center.md is /projects/ocr-center/.
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/[^_]*.md' }),
  schema: ({ image }) => projectSchema(image),
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
  schema: z.object({ title: z.string(), description: z.string() }),
});

export const collections = { projects, pages };
