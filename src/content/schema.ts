import { z } from 'astro/zod';

/**
 * Esquema de un proyecto. Vive separado de content.config.ts para poder validarlo en tests
 * sin levantar la capa de contenido de Astro.
 *
 * `area` y `status` son claves neutras: las etiquetas visibles salen del i18n
 * (projects.areas / projects.statuses), así un mismo valor sirve en ES y EN.
 */
export const areas = ['analysis', 'ml', 'nlp', 'viz', 'automation'] as const;
export const statuses = ['in-progress', 'academic', 'done'] as const;
export const covers = ['bars', 'line', 'bubbles', 'wells', 'rain'] as const;

export type Area = (typeof areas)[number];
export type Status = (typeof statuses)[number];
export type Cover = (typeof covers)[number];

export const projectSchema = z.object({
  title: z.string().min(1),
  /** La pregunta que responde el proyecto. */
  question: z.string().min(1),
  summary: z.string().min(1),
  /** Contexto del problema, en 2 o 3 oraciones: va en una tarjeta antes de "1. Preguntar". */
  context: z.string().min(1),
  area: z.enum(areas),
  /** Dominio libre y traducido: "E-commerce", "Energía"… */
  domain: z.string().min(1),
  status: z.enum(statuses),
  stack: z.array(z.string().min(1)).min(1),
  repo: z.url().optional(),
  notebook: z.url().optional(),
  demo: z.url().optional(),
  cover: z.enum(covers).default('bars'),
  featured: z.boolean().default(false),
  order: z.number().int().default(99),
  /** Personas que hicieron el proyecto, si fue en equipo (se omite en proyectos individuales). */
  teamSize: z.number().int().min(2).optional(),
  /** Año del proyecto (se muestra solo el año). */
  year: z.number().int().min(2000).max(2100),
});

export type ProjectData = z.infer<typeof projectSchema>;
