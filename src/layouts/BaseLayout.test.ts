import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../tests/helpers/render-astro';
import BaseLayout from './BaseLayout.astro';

const request = (path = '/') => new Request(`https://oscaralfrm.github.io${path}`);
const meta = (doc: Document, selector: string) => doc.querySelector(selector)?.getAttribute('content');

describe('<BaseLayout />', () => {
  it('declara el idioma del documento', async () => {
    const { document } = await renderAstro(BaseLayout, { request: request() });
    expect(document.documentElement.lang).toBe('es');
  });

  it('usa título y descripción por defecto del diccionario', async () => {
    const { document } = await renderAstro(BaseLayout, { request: request() });
    expect(document.title).toBe('Oscar Romero · Análisis y ciencia de datos');
    expect(meta(document, 'meta[name="description"]')).toMatch(/^Portafolio de Oscar Romero/);
  });

  it('compone el título de una página con el nombre del sitio', async () => {
    const { document } = await renderAstro(BaseLayout, {
      request: request('/proyectos/olist/'),
      props: { title: 'Olist', description: 'Caso Olist' },
    });
    expect(document.title).toBe('Olist · Oscar Romero');
    expect(meta(document, 'meta[name="description"]')).toBe('Caso Olist');
  });

  it('genera canonical y og:url absolutos a partir de la ruta', async () => {
    const { document } = await renderAstro(BaseLayout, { request: request('/proyectos/olist/') });
    const expected = 'https://oscaralfrm.github.io/proyectos/olist/';
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', expected);
    expect(meta(document, 'meta[property="og:url"]')).toBe(expected);
  });

  it('incluye Open Graph básico', async () => {
    const { document } = await renderAstro(BaseLayout, { request: request() });
    expect(meta(document, 'meta[property="og:title"]')).toBe(document.title);
    expect(meta(document, 'meta[property="og:locale"]')).toBe('es_AR');
    expect(meta(document, 'meta[property="og:image"]')).toBeUndefined();
    expect(meta(document, 'meta[name="twitter:card"]')).toBe('summary');
  });

  it('con imagen, emite og:image absoluta y tarjeta grande', async () => {
    const { document } = await renderAstro(BaseLayout, { request: request(), props: { image: '/og/default.png' } });
    expect(meta(document, 'meta[property="og:image"]')).toBe('https://oscaralfrm.github.io/og/default.png');
    expect(meta(document, 'meta[name="twitter:card"]')).toBe('summary_large_image');
  });

  it('tiene viewport y favicon', async () => {
    const { document } = await renderAstro(BaseLayout, { request: request() });
    expect(meta(document, 'meta[name="viewport"]')).toContain('width=device-width');
    expect(document.querySelector('link[rel="icon"]')).toHaveAttribute('href', '/favicon-32.png');
    expect(document.querySelector('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
  });

  it('estructura: skip link → header → main#contenido (con el slot) → footer', async () => {
    const { document } = await renderAstro(BaseLayout, {
      request: request(),
      slots: { default: '<h1>Contenido</h1>' },
    });
    const children = [...document.body.children].map((el) => el.tagName.toLowerCase());
    expect(children.slice(0, 4)).toEqual(['a', 'header', 'main', 'footer']);
    expect(document.body.firstElementChild).toHaveAttribute('href', '#contenido');
    expect(document.querySelector('main#contenido h1')).toHaveTextContent('Contenido');
  });

  it('declara las versiones por idioma con hreflang (y x-default en español)', async () => {
    const { document } = await renderAstro(BaseLayout, { request: request('/proyectos/olist/') });
    const alt = (hl: string) => document.querySelector(`link[rel="alternate"][hreflang="${hl}"]`)?.getAttribute('href');
    expect(alt('es')).toBe('https://oscaralfrm.github.io/proyectos/olist/');
    expect(alt('en')).toBe('https://oscaralfrm.github.io/en/proyectos/olist/');
    expect(alt('x-default')).toBe('https://oscaralfrm.github.io/proyectos/olist/');
  });

  it('en inglés usa lang, textos y og:locale en inglés', async () => {
    const { document } = await renderAstro(BaseLayout, { request: request('/en/'), props: { lang: 'en' } });
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Oscar Romero · Data analytics and data science');
    expect(meta(document, 'meta[property="og:locale"]')).toBe('en_US');
    expect(meta(document, 'meta[property="og:locale:alternate"]')).toBe('es_AR');
    expect(document.body.firstElementChild).toHaveTextContent('Skip to content');
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://oscaralfrm.github.io/en/');
  });

  it('carga el script de aparición al scroll (Motion)', async () => {
    const { html } = await renderAstro(BaseLayout, { request: request(), slots: { default: '<h1>Hola</h1>' } });
    expect(html).toMatch(/<script[^>]*type="module"/);
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(BaseLayout, { request: request(), slots: { default: '<h1>Hola</h1>' } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
