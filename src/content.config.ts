import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { projectSchema } from './content/schema';

/**
 * Un archivo por proyecto y por idioma: src/content/projects/<lang>/<slug>.mdx
 * El id de cada entrada es "<lang>/<slug>" (ver splitProjectId en src/lib/projects.ts).
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: projectSchema,
});

export const collections = { projects };
