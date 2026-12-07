import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Bubbles from './Bubbles.astro';

const items = [
  { size: 140, right: '9%', top: '60px' },
  { size: 36, left: '4%', bottom: '20px', opacity: 0.5, class: 'hidden md:block' },
];

describe('<Bubbles />', () => {
  it('renderiza una burbuja por ítem', async () => {
    const { root } = await renderAstro(Bubbles, { props: { items } });
    expect(root.querySelectorAll('.bubble')).toHaveLength(2);
  });

  it('todas son decorativas (aria-hidden)', async () => {
    const { root } = await renderAstro(Bubbles, { props: { items } });
    root.querySelectorAll('.bubble').forEach((b) => expect(b).toHaveAttribute('aria-hidden', 'true'));
  });

  it('traduce tamaño y posición a estilos inline y omite lo no definido', async () => {
    const { root } = await renderAstro(Bubbles, { props: { items } });
    const [first, second] = root.querySelectorAll<HTMLElement>('.bubble');
    expect(first.getAttribute('style')).toBe('width:140px;height:140px;top:60px;right:9%');
    expect(second.getAttribute('style')).toContain('bottom:20px');
    expect(second.getAttribute('style')).toContain('opacity:0.5');
    expect(second.getAttribute('style')).not.toContain('top');
  });

  it('acepta clases extra por burbuja', async () => {
    const { root } = await renderAstro(Bubbles, { props: { items } });
    expect(root.querySelectorAll('.bubble')[1]).toHaveClass('hidden', 'md:block');
  });

  it('con lista vacía no renderiza nada', async () => {
    const { root } = await renderAstro(Bubbles, { props: { items: [] } });
    expect(root.querySelectorAll('.bubble')).toHaveLength(0);
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Bubbles, { props: { items } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
