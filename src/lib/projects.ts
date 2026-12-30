import type { BadgeTone } from '../design/tokens';
import type { Area, ProjectData, Status } from '../content/schema';
import { isLang, localizePath, type Lang } from '../i18n/utils';

/** Proyecto listo para mostrar en una tarjeta. */
export type ProjectCardData = ProjectData & { slug: string; href: string };

/** "es/olist" → { lang: 'es', slug: 'olist' }. Falla si el archivo no está en una carpeta de idioma. */
export function splitProjectId(id: string): { lang: Lang; slug: string } {
  const [lang, ...rest] = id.split('/');
  const slug = rest.join('/');
  if (!isLang(lang) || !slug) {
    throw new Error(`Proyecto fuera de una carpeta de idioma: "${id}" (esperado "<es|en>/<slug>")`);
  }
  return { lang, slug };
}

export function projectHref(slug: string, lang: Lang): string {
  return localizePath(`/proyectos/${slug}/`, lang);
}

/** Destacados primero, después por `order` y, a igual orden, el más reciente. */
export function sortProjects<T extends Pick<ProjectData, 'order' | 'year' | 'featured'>>(projects: T[]): T[] {
  return [...projects].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order || b.year - a.year,
  );
}

/** Entradas de la colección → tarjetas del idioma pedido, ordenadas. */
export function toProjectCards(entries: { id: string; data: ProjectData }[], lang: Lang): ProjectCardData[] {
  const cards = entries
    .map((entry) => ({ ...splitProjectId(entry.id), data: entry.data }))
    .filter((entry) => entry.lang === lang)
    .map(({ slug, data }) => ({ ...data, slug, href: projectHref(slug, lang) }));
  return sortProjects(cards);
}

/** Áreas presentes, en el orden en que aparecen: así el filtro no ofrece opciones vacías. */
export function presentAreas(projects: Pick<ProjectData, 'area'>[]): Area[] {
  return [...new Set(projects.map((p) => p.area))];
}

export const areaTone: Record<Area, BadgeTone> = {
  analysis: 'green',
  ml: 'teal',
  nlp: 'blue',
  viz: 'yellow',
  automation: 'blue',
};

export const statusTone: Record<Status, BadgeTone> = {
  'in-progress': 'yellow',
  academic: 'indigo',
  done: 'green',
};
