import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { projectSchema } from '../../src/content/schema';
import { getTranslations, langs } from '../../src/i18n/utils';

/**
 * Valida el contenido real (los .mdx) sin levantar Astro: frontmatter contra el esquema,
 * paridad entre idiomas y estructura del marco de trabajo.
 */
const base = new URL('../../src/content/projects/', import.meta.url);

const read = (lang: string, file: string) => {
  const raw = readFileSync(new URL(`${lang}/${file}`, base), 'utf8');
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`${lang}/${file}: falta el frontmatter`);
  return { frontmatter: parse(match[1]), body: match[2] };
};

const files = Object.fromEntries(
  langs.map((lang) => [lang, readdirSync(new URL(`${lang}/`, base)).filter((f) => f.endsWith('.mdx')).sort()]),
) as Record<(typeof langs)[number], string[]>;

const all = langs.flatMap((lang) => files[lang].map((file) => ({ lang, file, ...read(lang, file) })));

describe('contenido de proyectos', () => {
  // Olist y ONU se sacaron en diciembre de 2026: por ahora hay un solo caso y vendrán otros.
  it('hay al menos un proyecto publicado', () => {
    expect(files.es.length).toBeGreaterThanOrEqual(1);
  });

  it('cada proyecto existe en ambos idiomas con el mismo slug', () => {
    expect(files.en).toEqual(files.es);
  });

  it('los slugs son kebab-case', () => {
    files.es.forEach((f) => expect(f).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.mdx$/));
  });

  describe.each(all)('$lang/$file', ({ lang, file, frontmatter, body }) => {
    it('el frontmatter cumple el esquema', () => {
      const result = projectSchema.safeParse(frontmatter);
      expect(result.success ? [] : result.error.issues).toEqual([]);
    });

    it('sigue el marco de 6 fases de Google: 6 secciones numeradas en orden', () => {
      const headings = [...body.matchAll(/^## (\d)\. /gm)].map((m) => Number(m[1]));
      expect(headings).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it('cada sección se llama como la fase del marco de la Home (mismo idioma)', () => {
      const titles = [...body.matchAll(/^## \d\. (.+)$/gm)].map((m) => m[1].trim());
      expect(titles).toEqual(getTranslations(lang).framework.steps.map((s) => s.title));
    });

    it('solo usa componentes MDX disponibles en la página', () => {
      const used = new Set([...body.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]));
      expect([...used].filter((c) => !['Callout', 'BarChart', 'DotPlot', 'NotebookWindow'].includes(c))).toEqual([]);
    });

    it('importa gráficos de src/components/charts, la ventana de notebook de ui y datos de src/data/(charts|code)', () => {
      const imports = [...body.matchAll(/^import .+ from ['"](.+)['"];?$/gm)].map((m) => m[1]);
      imports.forEach((path) =>
        expect(path).toMatch(/^\.\.\/\.\.\/\.\.\/(components\/charts\/|components\/ui\/NotebookWindow\.astro$|data\/(charts|code)\/)/),
      );
    });

    it('las ventanas de código muestran código real (de src/data/code) y, si hay salida, también viene de ahí', () => {
      const cells = [...body.matchAll(/<NotebookWindow\b[^>]*/g)].map((m) => m[0]);
      cells.forEach((tag) => {
        expect(tag).toMatch(/code=\{\w+\.code\}/);
        if (tag.includes('output=')) expect(tag).toMatch(/output=\{\w+\.output\}/);
      });
    });

    it('las imágenes del cuerpo salen de src/assets/projects/<slug>/ y tienen texto alternativo', () => {
      const images = [...body.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
      images.forEach(([, alt, path]) => {
        expect(alt.length).toBeGreaterThan(20);
        expect(path).toMatch(new RegExp(`^\\.\\./\\.\\./\\.\\./assets/projects/${file.replace('.mdx', '')}/`));
      });
    });

    it('cada gráfico es una isla que se hidrata al hacerse visible', () => {
      const charts = [...body.matchAll(/<(BarChart|DotPlot)\b[^>]*/g)].map((m) => m[0]);
      charts.forEach((tag) => expect(tag).toContain('client:visible'));
    });
  });

  it.each(files.es)('%s: los campos que no se traducen coinciden entre idiomas', (file) => {
    const pick = ({ area, status, cover, order, year, stack, repo, notebook, demo, teamSize }: Record<string, unknown>) => ({
      area, status, cover, order, year, stack, repo, notebook, demo, teamSize,
    });
    expect(pick(read('en', file).frontmatter)).toEqual(pick(read('es', file).frontmatter));
  });

  it.each(files.es)('%s: los campos que sí se traducen están traducidos', (file) => {
    const es = read('es', file).frontmatter;
    const en = read('en', file).frontmatter;
    for (const key of ['question', 'summary'] as const) expect(en[key]).not.toBe(es[key]);
  });
});
