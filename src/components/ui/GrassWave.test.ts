import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import GrassWave from './GrassWave.astro';

describe('<GrassWave />', () => {
  it('es un SVG decorativo y no enfocable', async () => {
    const { root } = await renderAstro(GrassWave);
    const svg = root.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('tiene 3 capas en orden lima → hoja → crema', async () => {
    const { root } = await renderAstro(GrassWave);
    const fills = [...root.querySelectorAll('path')].map((p) => p.getAttribute('fill'));
    expect(fills).toEqual(['var(--color-lima)', 'var(--color-hoja)', 'var(--color-crema)']);
  });

  it('usa 160px de alto por defecto y acepta otro valor', async () => {
    const def = await renderAstro(GrassWave);
    expect(def.root.querySelector('svg')).toHaveAttribute('style', 'height:160px');

    const mobile = await renderAstro(GrassWave, { props: { height: 80 } });
    expect(mobile.root.querySelector('svg')).toHaveAttribute('style', 'height:80px');
  });

  it('se estira al ancho (preserveAspectRatio="none")', async () => {
    const { root } = await renderAstro(GrassWave);
    expect(root.querySelector('svg')).toHaveAttribute('preserveAspectRatio', 'none');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(GrassWave);
    expect(await axeViolations(html)).toEqual([]);
  });
});
