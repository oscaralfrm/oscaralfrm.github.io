import { describe, expect, it, vi } from 'vitest';
import { projectData } from '../fixtures/projects';

// Las páginas leen la colección; en los tests la reemplazamos por datos fijos.
vi.mock('astro:content', () => ({
  getCollection: async () => [
    { id: 'es/olist', data: projectData() },
    { id: 'en/olist', data: projectData({ title: 'Olist EN' }) },
    { id: 'es/hidro', data: projectData({ title: 'Hidro', area: 'ml', order: 2 }) },
    { id: 'en/hidro', data: projectData({ title: 'Hidro EN', area: 'ml', order: 2 }) },
  ],
}));
import { axeViolations, renderAstro } from '../helpers/render-astro';
import IndexEs from '../../src/pages/index.astro';
import IndexEn from '../../src/pages/en/index.astro';

const pages = [
  { name: 'Home (es)', component: IndexEs, path: '/', lang: 'es' },
  { name: 'Home (en)', component: IndexEn, path: '/en/', lang: 'en' },
] as const;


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

  it('los enlaces a anclas de esta página apuntan a ids existentes', async () => {
    const { document } = await render();
    const anchors = [...document.querySelectorAll('a[href*="#"]')]
      .map((a) => a.getAttribute('href')!)
      .filter((href) => href.startsWith('#') || href.startsWith(`${path}#`))
      .map((href) => href.split('#')[1])
      .filter(Boolean);
    expect(anchors.length).toBeGreaterThan(0);
    expect(anchors.filter((id) => !document.getElementById(id))).toEqual([]);
  });

  it('tiene las 5 secciones y solo los proyectos de su idioma', async () => {
    const { document } = await render();
    expect([...document.querySelectorAll('main > section')].map((el) => el.id)).toEqual([
      'inicio', 'proyectos', 'marco', 'sobre-mi', 'contacto',
    ]);
    const titles = [...document.querySelectorAll('#projects-grid h3')].map((h) => h.textContent);
    expect(titles).toEqual(lang === 'es' ? ['Olist: qué hace feliz a un cliente', 'Hidro'] : ['Olist EN', 'Hidro EN']);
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
