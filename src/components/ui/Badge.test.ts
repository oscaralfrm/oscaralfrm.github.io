import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { badgeTones } from '../../design/tokens';
import Badge from './Badge.astro';

describe('<Badge />', () => {
  it('muestra el texto del slot', async () => {
    const { root } = await renderAstro(Badge, { slots: { default: 'En progreso' } });
    expect(root.firstElementChild).toHaveTextContent('En progreso');
  });

  it('usa el tono green por defecto', async () => {
    const { root } = await renderAstro(Badge, { slots: { default: 'x' } });
    expect((root.firstElementChild as HTMLElement).dataset.tone).toBe('green');
  });

  it.each(Object.keys(badgeTones) as (keyof typeof badgeTones)[])('aplica los colores del tono %s', async (tone) => {
    const { root } = await renderAstro(Badge, { props: { tone }, slots: { default: 'x' } });
    const style = root.firstElementChild!.getAttribute('style')!;
    expect(style).toContain(`background:${badgeTones[tone].bg}`);
    expect(style).toContain(`color:${badgeTones[tone].fg}`);
  });

  it('la variante glass no lleva colores inline y usa la utilidad glass', async () => {
    const { root } = await renderAstro(Badge, { props: { variant: 'glass' }, slots: { default: 'x' } });
    const el = root.firstElementChild!;
    expect(el).toHaveClass('glass');
    expect(el.hasAttribute('style')).toBe(false);
  });

  it('el punto de estado es decorativo (aria-hidden) y solo aparece con dot', async () => {
    const without = await renderAstro(Badge, { slots: { default: 'x' } });
    expect(without.root.querySelector('[data-dot]')).toBeNull();

    const withDot = await renderAstro(Badge, { props: { dot: true, variant: 'glass' }, slots: { default: 'x' } });
    expect(withDot.root.querySelector('[data-dot]')).toHaveAttribute('aria-hidden', 'true');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Badge, { props: { dot: true }, slots: { default: 'Abierto a pasantías' } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
