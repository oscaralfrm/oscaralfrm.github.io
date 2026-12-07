import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../helpers/render-astro';
import IndexEs from '../../src/pages/index.astro';
import IndexEn from '../../src/pages/en/index.astro';

const pages = [
  { name: 'Home (es)', component: IndexEs, path: '/', lang: 'es' },
  { name: 'Home (en)', component: IndexEn, path: '/en/', lang: 'en' },
] as const;

// Secciones de la fase 2: los enlaces ya existen, las secciones todavía no.
const pending = new Set(['proyectos', 'marco', 'sobre-mi', 'contacto']);

describe.each(pages)('Página: $name', ({ component, path, lang }) => {
  const render = () => renderAstro(component, { request: new Request(`https://oscaralfrm.github.io${path}`) });

  it('declara el idioma correcto', async () => {
    const { document } = await render();
    expect(document.documentElement.lang).toBe(lang);
  });

  it('tiene exactamente un H1', async () => {
    const { document } = await render();
    expect(document.querySelectorAll('h1')).toHaveLength(1);
  });

  it('tiene los landmarks banner, main y contentinfo, una sola vez cada uno', async () => {
    const { document } = await render();
    expect(document.querySelectorAll('body > header')).toHaveLength(1);
    expect(document.querySelectorAll('main')).toHaveLength(1);
    expect(document.querySelectorAll('body > footer')).toHaveLength(1);
  });

  it('los ids son únicos', async () => {
    const { document } = await render();
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('los enlaces a anclas de esta página apuntan a ids existentes (o a secciones pendientes)', async () => {
    const { document } = await render();
    const anchors = [...document.querySelectorAll('a[href*="#"]')]
      .map((a) => a.getAttribute('href')!)
      .filter((href) => href.startsWith('#') || href.startsWith(`${path}#`))
      .map((href) => href.split('#')[1])
      .filter(Boolean);
    expect(anchors.length).toBeGreaterThan(0);
    expect(anchors.filter((id) => !document.getElementById(id) && !pending.has(id))).toEqual([]);
  });

  it('todas las imágenes tienen alt (vacío si son decorativas)', async () => {
    const { document } = await render();
    document.querySelectorAll('img').forEach((img) => expect(img.hasAttribute('alt')).toBe(true));
  });

  it('no tiene violaciones de accesibilidad en la página completa', async () => {
    const { html } = await render();
    expect(await axeViolations(html)).toEqual([]);
  });
});
