import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { covers } from '../../content/schema';
import MiniPreview from './MiniPreview.astro';

describe('<MiniPreview />', () => {
  it.each([
    ['bars', 'rect', 6],
    ['line', 'path', 3],
    ['bubbles', 'circle', 6],
  ] as const)('%s dibuja sus %s', async (kind, shape, count) => {
    const { root } = await renderAstro(MiniPreview, { props: { kind } });
    expect(root.querySelector(`[data-cover="${kind}"]`)).not.toBeNull();
    expect(root.querySelectorAll(`svg ${shape}`)).toHaveLength(count);
  });

  it('wells: pozo con bombeo y los 4 perfiles de K-Means', async () => {
    const { root } = await renderAstro(MiniPreview, { props: { kind: 'wells' } });
    expect(root.querySelector('[data-part="pumpjack"]')).not.toBeNull();
    const clusters = root.querySelectorAll('[data-part="clusters"] circle[r="19"]');
    expect(clusters).toHaveLength(4);
    expect(new Set([...clusters].map((c) => c.getAttribute('fill'))).size).toBe(4);
  });

  it('rain: nube con lluvia, base de datos y notificación', async () => {
    const { root } = await renderAstro(MiniPreview, { props: { kind: 'rain' } });
    for (const part of ['cloud', 'database', 'notification']) {
      expect(root.querySelector(`[data-part="${part}"]`)).not.toBeNull();
    }
    expect(root.querySelectorAll('[data-part="cloud"] line').length).toBeGreaterThanOrEqual(4);
  });

  it.each(covers)('%s es decorativa y tiene su propio fondo', async (kind) => {
    const { root } = await renderAstro(MiniPreview, { props: { kind } });
    expect(root.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(root.querySelector('[data-cover]')?.getAttribute('style')).toMatch(/^background:linear-gradient/);
  });

  it('burbujas y lluvia se centran; barras y pozo apoyan en la base', async () => {
    for (const kind of ['bubbles', 'rain'] as const) {
      const { root } = await renderAstro(MiniPreview, { props: { kind } });
      expect(root.querySelector('[data-cover]')).toHaveClass('items-center');
    }
    const wells = await renderAstro(MiniPreview, { props: { kind: 'wells' } });
    expect(wells.root.querySelector('[data-cover]')).toHaveClass('items-end');
    const bars = await renderAstro(MiniPreview, { props: { kind: 'bars' } });
    expect(bars.root.querySelector('[data-cover]')).toHaveClass('items-end');
  });

  it.each(covers)('%s no tiene violaciones de accesibilidad', async (kind) => {
    const { html } = await renderAstro(MiniPreview, { props: { kind } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
