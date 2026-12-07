import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Header from './Header.astro';

const render = (lang: 'es' | 'en' = 'es') =>
  renderAstro(Header, {
    props: { lang },
    request: new Request(`https://oscaralfrm.github.io${lang === 'en' ? '/en/' : '/'}`),
  });

describe('<Header />', () => {
  it('es un banner sticky de vidrio', async () => {
    const { root } = await render();
    expect(root.querySelector('header')).toHaveClass('glass', 'sticky', 'top-0');
  });

  it('el logo enlaza a la home del idioma y la imagen es decorativa (el nombre ya es el texto)', async () => {
    const es = await render('es');
    const logo = es.root.querySelector('header > div > a')!;
    expect(logo).toHaveAttribute('href', '/');
    expect(logo).toHaveTextContent('Oscar Romero');
    expect(logo.querySelector('img[data-logo]')).toHaveAttribute('alt', '');

    const en = await render('en');
    expect(en.root.querySelector('header > div > a')).toHaveAttribute('href', '/en/');
  });

  it('la navegación principal tiene las 4 secciones en orden', async () => {
    const { root } = await render();
    const nav = root.querySelector('nav[aria-label="Principal"]')!;
    const links = [...nav.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')]);
    expect(links).toEqual([
      ['Proyectos', '/#proyectos'],
      ['Marco de trabajo', '/#marco'],
      ['Sobre mí', '/#sobre-mi'],
      ['Contacto', '/#contacto'],
    ]);
  });

  it('en inglés traduce la navegación y prefija las rutas con /en/', async () => {
    const { root } = await render('en');
    const nav = root.querySelector('nav[aria-label="Main"]')!;
    const links = [...nav.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')]);
    expect(links).toEqual([
      ['Projects', '/en/#proyectos'],
      ['How I work', '/en/#marco'],
      ['About me', '/en/#sobre-mi'],
      ['Contact', '/en/#contacto'],
    ]);
  });

  it('el selector de idioma apunta a la otra versión de la página actual', async () => {
    const es = await render('es');
    expect(es.root.querySelector('[data-lang-switch]')).toHaveAttribute('href', '/en/');
    const en = await render('en');
    expect(en.root.querySelector('[data-lang-switch]')).toHaveAttribute('href', '/');
  });

  it('la nav de escritorio y el CTA se ocultan en mobile', async () => {
    const { root } = await render();
    expect(root.querySelector('nav[aria-label="Principal"]')).toHaveClass('hidden', 'md:block');
    const wrapper = root.querySelector('[data-desktop-cta]')!;
    expect(wrapper).toHaveClass('hidden', 'md:block');
    expect(wrapper.querySelector('a')).toHaveTextContent('Contactar');
    expect(wrapper.querySelector('a')).toHaveClass('gloss');
  });

  it('nunca le pasa utilidades de display a un Button (chocan con su inline-flex)', async () => {
    const { root } = await render();
    root.querySelectorAll('a[data-variant], button[data-variant]').forEach((el) => {
      expect(el.className).not.toMatch(/(^|\s)(md:|sm:|lg:)?(hidden|block)(\s|$)/);
    });
  });

  it('incluye el menú mobile como isla hidratada solo en pantallas chicas', async () => {
    const { root } = await render('en');
    const island = root.querySelector('astro-island')!;
    expect(island.getAttribute('client')).toBe('media');
    expect(island.getAttribute('opts')).toContain('(max-width: 767px)');
    expect(island.querySelector('button')).toHaveAttribute('aria-label', 'Open menu');
  });

  it.each(['es', 'en'] as const)('no tiene violaciones de accesibilidad (%s)', async (lang) => {
    const { html } = await render(lang);
    expect(await axeViolations(html)).toEqual([]);
  });
});
