import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { projectSchema } from '../../src/content/schema';
import { langs } from '../../src/i18n/utils';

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
  it('hay al menos 2 proyectos (criterio del MVP)', () => {
    expect(files.es.length).toBeGreaterThanOrEqual(2);
  });

  it('cada proyecto existe en ambos idiomas con el mismo slug', () => {
    expect(files.en).toEqual(files.es);
  });

  it('los slugs son kebab-case', () => {
    files.es.forEach((f) => expect(f).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.mdx$/));
  });

  describe.each(all)('$lang/$file', ({ frontmatter, body }) => {
    it('el frontmatter cumple el esquema', () => {
      const result = projectSchema.safeParse(frontmatter);
      expect(result.success ? [] : result.error.issues).toEqual([]);
    });

    it('sigue el marco de trabajo: 5 secciones numeradas en orden', () => {
      const headings = [...body.matchAll(/^## (\d)\. /gm)].map((m) => Number(m[1]));
      expect(headings).toEqual([1, 2, 3, 4, 5]);
    });

    it('solo usa componentes MDX disponibles en la página', () => {
      const used = new Set([...body.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]));
      expect([...used].filter((c) => !['Callout'].includes(c))).toEqual([]);
    });
  });

  it.each(files.es)('%s: los campos que no se traducen coinciden entre idiomas', (file) => {
    const pick = ({ area, status, cover, order, year, stack, repo, notebook, demo }: Record<string, unknown>) => ({
      area, status, cover, order, year, stack, repo, notebook, demo,
    });
    expect(pick(read('en', file).frontmatter)).toEqual(pick(read('es', file).frontmatter));
  });

  it.each(files.es)('%s: los campos que sí se traducen están traducidos', (file) => {
    const es = read('es', file).frontmatter;
    const en = read('en', file).frontmatter;
    for (const key of ['question', 'summary'] as const) expect(en[key]).not.toBe(es[key]);
  });
});
