import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Chip from './Chip.astro';

describe('<Chip />', () => {
  it('muestra el texto del slot', async () => {
    const { root } = await renderAstro(Chip, { slots: { default: 'pandas' } });
    expect(root.querySelector('span')).toHaveTextContent('pandas');
  });

  it('usa tipografía mono y radio de 8px (rounded-lg)', async () => {
    const { root } = await renderAstro(Chip, { slots: { default: 'SQL' } });
    expect(root.querySelector('span')).toHaveClass('font-mono', 'rounded-lg');
  });

  it('suma clases extra', async () => {
    const { root } = await renderAstro(Chip, { props: { class: 'ml-2' }, slots: { default: 'SQL' } });
    expect(root.querySelector('span')).toHaveClass('ml-2');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Chip, { slots: { default: 'Python' } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
