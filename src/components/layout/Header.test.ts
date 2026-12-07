import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Header from './Header.astro';

describe('<Header />', () => {
  it('es un banner sticky de vidrio', async () => {
    const { root } = await renderAstro(Header);
    const header = root.querySelector('header')!;
    expect(header).toHaveClass('glass', 'sticky', 'top-0');
  });

  it('el logo enlaza a la home y el círculo es decorativo', async () => {
    const { root } = await renderAstro(Header);
    const logo = root.querySelector('header > div > a')!;
    expect(logo).toHaveAttribute('href', '/');
    expect(logo).toHaveTextContent('Oscar Romero');
    expect(logo.querySelector('.gloss')).toHaveAttribute('aria-hidden', 'true');
  });

  it('la navegación principal tiene las 4 secciones en orden', async () => {
    const { root } = await renderAstro(Header);
    const nav = root.querySelector('nav[aria-label="Principal"]')!;
    const links = [...nav.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')]);
    expect(links).toEqual([
      ['Proyectos', '/#proyectos'],
      ['Marco de trabajo', '/#marco'],
      ['Sobre mí', '/#sobre-mi'],
      ['Contacto', '/#contacto'],
    ]);
  });

  it('la nav de escritorio y el CTA se ocultan en mobile', async () => {
    const { root } = await renderAstro(Header);
    expect(root.querySelector('nav[aria-label="Principal"]')).toHaveClass('hidden', 'md:block');
    const cta = [...root.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Contactar')!;
    expect(cta).toHaveClass('gloss', 'hidden', 'md:inline-flex');
  });

  it('incluye el menú mobile como isla hidratada solo en pantallas chicas', async () => {
    const { root } = await renderAstro(Header);
    const island = root.querySelector('astro-island')!;
    expect(island).not.toBeNull();
    expect(island.getAttribute('client')).toBe('media');
    expect(island.getAttribute('opts')).toContain('(max-width: 767px)');
    expect(island.querySelector('button')).toHaveAttribute('aria-label', 'Abrir menú');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Header);
    expect(await axeViolations(html)).toEqual([]);
  });
});
