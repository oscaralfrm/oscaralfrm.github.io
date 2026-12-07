import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import GlassCard from './GlassCard.astro';

describe('<GlassCard />', () => {
  it('renderiza un <div> con vidrio y radio de tarjeta por defecto', async () => {
    const { root } = await renderAstro(GlassCard, { slots: { default: '<p>Hola</p>' } });
    const el = root.firstElementChild!;
    expect(el.tagName).toBe('DIV');
    expect(el).toHaveClass('glass', 'rounded-[var(--radius-card)]');
    expect(el.querySelector('p')).toHaveTextContent('Hola');
  });

  it.each(['article', 'li', 'figure'] as const)('permite cambiar la etiqueta a <%s>', async (as) => {
    const { root } = await renderAstro(GlassCard, { props: { as }, slots: { default: 'x' } });
    expect(root.querySelector(as)).not.toBeNull();
  });

  it('solo se levanta en hover cuando se pide', async () => {
    const plain = await renderAstro(GlassCard, { slots: { default: 'x' } });
    expect(plain.root.firstElementChild).not.toHaveClass('hover:-translate-y-1');

    const lifted = await renderAstro(GlassCard, { props: { hover: true }, slots: { default: 'x' } });
    expect(lifted.root.firstElementChild).toHaveClass('hover:-translate-y-1');
  });

  it('pasa atributos extra (id, aria-labelledby)', async () => {
    const { root } = await renderAstro(GlassCard, {
      props: { as: 'article', id: 'olist', 'aria-labelledby': 'olist-title' },
      slots: { default: '<h3 id="olist-title">Olist</h3>' },
    });
    const el = root.querySelector('article')!;
    expect(el.id).toBe('olist');
    expect(el).toHaveAttribute('aria-labelledby', 'olist-title');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(GlassCard, { props: { as: 'article' }, slots: { default: '<h2>Título</h2>' } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
