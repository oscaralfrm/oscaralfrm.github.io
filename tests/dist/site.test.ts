import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { beforeAll, describe, expect, it } from 'vitest';

/**
 * Revisa el sitio construido: cada enlace interno (archivo y ancla) existe,
 * cada página tiene un H1, idioma y versión en el otro idioma.
 */
const dist = fileURLToPath(new URL('../../dist/', import.meta.url));

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

/** dist/en/proyectos/olist/index.html → /en/proyectos/olist/ */
const toRoute = (file: string) => `/${relative(dist, file).split(sep).join('/')}`.replace(/index\.html$/, '');

/** /en/proyectos/olist/ → dist/en/proyectos/olist/index.html */
const toFile = (route: string) => join(dist, decodeURI(route), route.endsWith('/') ? 'index.html' : '');

type Page = { route: string; document: Document };
let pages: Page[] = [];

beforeAll(() => {
  if (!existsSync(dist)) throw new Error('No existe dist/: corré `npm run build` antes.');
  pages = walk(dist)
    .filter((f) => f.endsWith('.html'))
    .map((file) => ({ route: toRoute(file), document: new JSDOM(readFileSync(file, 'utf8')).window.document }));
});

const byRoute = (route: string) => pages.find((p) => p.route === route);

describe('sitio construido', () => {
  it('genera la Home y las páginas de proyecto en ambos idiomas', () => {
    const routes = pages.map((p) => p.route);
    expect(routes).toContain('/');
    expect(routes).toContain('/en/');
    const es = routes.filter((r) => r.startsWith('/proyectos/'));
    const en = routes.filter((r) => r.startsWith('/en/proyectos/')).map((r) => r.replace(/^\/en/, ''));
    expect(es.length).toBeGreaterThanOrEqual(2);
    expect(en.sort()).toEqual(es.sort());
  });

  it('cada página tiene un único H1, lang y title', () => {
    for (const { route, document } of pages) {
      expect(document.querySelectorAll('h1'), route).toHaveLength(1);
      expect(document.documentElement.lang, route).toMatch(/^(es|en)$/);
      expect(document.title.length, route).toBeGreaterThan(0);
    }
  });

  it('todos los enlaces internos apuntan a archivos y anclas que existen', () => {
    const broken: string[] = [];
    for (const { route, document } of pages) {
      const refs = [
        ...[...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')!),
        ...[...document.querySelectorAll('link[href], script[src], img[src]')].map(
          (el) => el.getAttribute('href') ?? el.getAttribute('src')!,
        ),
      ];
      for (const ref of refs) {
        if (/^(https?:|mailto:|data:|\/\/)/.test(ref)) continue;
        const url = new URL(ref, `https://x${route}`);
        const target = url.pathname;
        const isPage = target.endsWith('/') || target.endsWith('.html');
        if (!existsSync(toFile(target))) {
          broken.push(`${route} → ${ref} (no existe)`);
          continue;
        }
        if (url.hash && isPage) {
          const id = decodeURIComponent(url.hash.slice(1));
          const doc = byRoute(target)?.document;
          if (!doc?.getElementById(id)) broken.push(`${route} → ${ref} (falta #${id})`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it('el selector de idioma de cada página lleva a su equivalente', () => {
    for (const { route, document } of pages) {
      const href = document.querySelector('[data-lang-switch]')?.getAttribute('href');
      expect(href, route).toBeTruthy();
      expect(byRoute(href!), `${route} → ${href}`).toBeDefined();
    }
  });

  it('los CV enlazados existen', () => {
    for (const { route, document } of pages) {
      document.querySelectorAll('a[href$=".pdf"]').forEach((a) => {
        expect(existsSync(toFile(a.getAttribute('href')!)), route).toBe(true);
      });
    }
  });
});
