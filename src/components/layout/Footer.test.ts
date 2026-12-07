import { afterEach, describe, expect, it, vi } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Footer from './Footer.astro';

describe('<Footer />', () => {
  afterEach(() => vi.useRealTimers());

  it('muestra el año actual (no uno fijo)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2031-03-15T12:00:00Z'));
    const { root } = await renderAstro(Footer);
    expect(root.querySelector('footer')).toHaveTextContent('© 2031 Oscar Romero');
  });

  it('enlaza el handle al perfil de GitHub', async () => {
    const { root } = await renderAstro(Footer);
    const link = root.querySelector('footer a')!;
    expect(link).toHaveTextContent('@oscaralfrm');
    expect(link).toHaveAttribute('href', 'https://github.com/oscaralfrm');
  });

  it('muestra con qué está hecho el sitio, en el idioma pedido', async () => {
    const es = await renderAstro(Footer);
    expect(es.root.querySelector('footer')).toHaveTextContent('Hecho con Astro + React · GitHub Pages');
    const en = await renderAstro(Footer, { props: { lang: 'en' } });
    expect(en.root.querySelector('footer')).toHaveTextContent('Built with Astro + React · GitHub Pages');
  });

  it('debajo de la línea, una fila: créditos, mascota en el centro y stack', async () => {
    const { root } = await renderAstro(Footer);
    const row = root.querySelector('footer > [data-footer-row]')!;
    expect(row).toHaveClass('border-t', 'items-center', 'lg:grid-cols-[1fr_auto_1fr]');
    const [credits, art, stack] = [...row.children];
    expect(credits).toHaveTextContent('©');
    expect(art).toHaveAttribute('data-footer-art');
    expect(stack).toHaveTextContent('Astro');
    // En escritorio la mascota queda en la columna central.
    expect(art).toHaveClass('lg:order-2');
  });

  it('el tamaño de la mascota se adapta al viewport, con un mínimo y un máximo', async () => {
    const { root } = await renderAstro(Footer);
    expect(root.querySelector('[data-footer-art] img')).toHaveClass('w-[clamp(112px,12vw,168px)]');
  });

  it('incluye la mascota volando, decorativa y con carga diferida', async () => {
    const { root } = await renderAstro(Footer);
    const img = root.querySelector('[data-footer-art] img')!;
    expect(img).toHaveAttribute('data-mascot', 'analyst3');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Footer);
    expect(await axeViolations(html)).toEqual([]);
  });
});
