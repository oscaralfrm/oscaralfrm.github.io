import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import LangSwitch from './LangSwitch.astro';

const render = (lang: 'es' | 'en', pathname: string) => renderAstro(LangSwitch, { props: { lang, pathname } });

describe('<LangSwitch />', () => {
  it('en español enlaza a la versión en inglés de la misma página', async () => {
    const { root } = await render('es', '/proyectos/olist/');
    const link = root.querySelector('a')!;
    expect(link).toHaveAttribute('href', '/en/proyectos/olist/');
    expect(link).toHaveAttribute('hreflang', 'en');
    expect(link).toHaveAttribute('lang', 'en');
  });

  it('en inglés enlaza a la versión en español', async () => {
    const { root } = await render('en', '/en/');
    const link = root.querySelector('a')!;
    expect(link).toHaveAttribute('href', '/');
    expect(link).toHaveAttribute('hreflang', 'es');
  });

  it('muestra el código del idioma destino y un nombre accesible completo', async () => {
    const { root } = await render('es', '/');
    const link = root.querySelector('a')!;
    expect(link.querySelector('span:not(.sr-only)')).toHaveTextContent(/^EN$/);
    expect(link.textContent?.replace(/\s+/g, ' ').trim()).toBe('EN – English');
  });

  it('el ícono es decorativo y el área táctil mide al menos 44px', async () => {
    const { root } = await render('es', '/');
    const link = root.querySelector('a')!;
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(link).toHaveClass('min-h-11', 'min-w-11');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await render('es', '/');
    expect(await axeViolations(html)).toEqual([]);
  });
});
