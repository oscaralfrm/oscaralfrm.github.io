import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Logo from './Logo.astro';

const img = async (props: Record<string, unknown> = {}) => {
  const { root, html } = await renderAstro(Logo, { props });
  return { el: root.querySelector('img')!, html };
};

describe('<Logo />', () => {
  it('es decorativo por defecto (alt vacío)', async () => {
    expect((await img()).el).toHaveAttribute('alt', '');
  });

  it('acepta un alt cuando va solo', async () => {
    expect((await img({ alt: 'oscaralfrm' })).el).toHaveAttribute('alt', 'oscaralfrm');
  });

  it('mide 32px por defecto, con ancho y alto declarados', async () => {
    const { el } = await img();
    expect(el).toHaveAttribute('width', '32');
    expect(el).toHaveAttribute('height', '32');
  });

  it('sirve WebP en 1x y 2x y carga inmediata (está arriba de todo)', async () => {
    const { el } = await img({ size: 40 });
    expect(el.getAttribute('src')).toMatch(/webp/);
    expect(el.getAttribute('srcset')).toMatch(/2x/);
    expect(el).toHaveAttribute('loading', 'eager');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    expect(await axeViolations((await img()).html)).toEqual([]);
  });
});
