import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { contrastRatio } from '../../design/tokens';
import Callout from './Callout.astro';

describe('<Callout />', () => {
  it('es una nota (role="note") con el contenido del slot', async () => {
    const { root } = await renderAstro(Callout, { slots: { default: '<p>Texto</p>' } });
    const note = root.querySelector('[role="note"]')!;
    expect(note.tagName).toBe('ASIDE');
    expect(note).toHaveTextContent('Texto');
  });

  it('usa el tono info por defecto y acepta progress', async () => {
    const info = await renderAstro(Callout, { slots: { default: 'x' } });
    expect(info.root.querySelector('aside')?.dataset.tone).toBe('info');
    const progress = await renderAstro(Callout, { props: { tone: 'progress' }, slots: { default: 'x' } });
    expect(progress.root.querySelector('aside')?.dataset.tone).toBe('progress');
  });

  it('muestra el título solo si se pasa', async () => {
    const without = await renderAstro(Callout, { slots: { default: 'x' } });
    expect(without.root.querySelector('aside p.font-semibold')).toBeNull();
    const withTitle = await renderAstro(Callout, { props: { title: 'Limitaciones' }, slots: { default: 'x' } });
    expect(withTitle.root.querySelector('aside p.font-semibold')).toHaveTextContent('Limitaciones');
  });

  it('el ícono es decorativo', async () => {
    const { root } = await renderAstro(Callout, { slots: { default: 'x' } });
    expect(root.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('el texto del tono progress cumple contraste AA', () => {
    expect(contrastRatio('#4D3C00', '#FFF9E0')).toBeGreaterThanOrEqual(4.5);
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Callout, { props: { title: 'Nota', tone: 'progress' }, slots: { default: '<p>x</p>' } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
