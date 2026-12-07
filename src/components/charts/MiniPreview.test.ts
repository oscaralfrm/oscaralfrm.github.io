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

  it.each(covers)('%s es decorativa y tiene su propio fondo', async (kind) => {
    const { root } = await renderAstro(MiniPreview, { props: { kind } });
    expect(root.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(root.querySelector('[data-cover]')?.getAttribute('style')).toMatch(/^background:linear-gradient/);
  });

  it('las burbujas se centran; barras y líneas apoyan en la base', async () => {
    const bubbles = await renderAstro(MiniPreview, { props: { kind: 'bubbles' } });
    expect(bubbles.root.querySelector('[data-cover]')).toHaveClass('items-center');
    const bars = await renderAstro(MiniPreview, { props: { kind: 'bars' } });
    expect(bars.root.querySelector('[data-cover]')).toHaveClass('items-end');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(MiniPreview, { props: { kind: 'line' } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
