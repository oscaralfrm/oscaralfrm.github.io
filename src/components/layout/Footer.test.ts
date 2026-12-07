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

  it('muestra con qué está hecho el sitio', async () => {
    const { root } = await renderAstro(Footer);
    expect(root.querySelector('footer')).toHaveTextContent('Hecho con Astro + React · GitHub Pages');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Footer);
    expect(await axeViolations(html)).toEqual([]);
  });
});
