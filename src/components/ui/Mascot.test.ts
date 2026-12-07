import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Mascot from './Mascot.astro';

const img = async (props: Record<string, unknown>) => {
  const { root, html } = await renderAstro(Mascot, { props: { pose: 'analyst3', alt: '', width: 320, ...props } });
  return { el: root.querySelector('img')!, html };
};

describe('<Mascot />', () => {
  it('renderiza la pose pedida', async () => {
    const { el } = await img({});
    expect(el.dataset.mascot).toBe('analyst3');
  });

  it('tiene las tres poses: analyst1, analyst2 y analyst3', async () => {
    for (const pose of ['analyst1', 'analyst2', 'analyst3']) {
      const { el } = await img({ pose });
      expect(el.dataset.mascot).toBe(pose);
    }
  });

  it('sirve WebP optimizado con srcset 0.5x / 1x / 2x', async () => {
    const { el } = await img({ width: 320 });
    const srcset = el.getAttribute('srcset')!;
    expect(srcset).toMatch(/160w/);
    expect(srcset).toMatch(/320w/);
    expect(srcset).toMatch(/640w/);
    expect(srcset).toMatch(/webp/);
    expect(el.getAttribute('sizes')).toBe('320px');
  });

  it('no genera anchos mayores que la imagen original', async () => {
    const { el } = await img({ width: 1200 }); // original: 1774px
    expect(el.getAttribute('srcset')).not.toMatch(/2400w/);
  });

  it('declara width y height (evita saltos de layout)', async () => {
    const { el } = await img({});
    expect(Number(el.getAttribute('width'))).toBeGreaterThan(0);
    expect(Number(el.getAttribute('height'))).toBeGreaterThan(0);
  });

  it('por defecto carga diferida; con priority, carga inmediata con prioridad alta', async () => {
    const lazy = await img({});
    expect(lazy.el).toHaveAttribute('loading', 'lazy');
    expect(lazy.el).not.toHaveAttribute('fetchpriority');

    const eager = await img({ priority: true });
    expect(eager.el).toHaveAttribute('loading', 'eager');
    expect(eager.el).toHaveAttribute('fetchpriority', 'high');
  });

  it('respeta el alt (vacío = decorativa) y un sizes personalizado', async () => {
    expect((await img({})).el).toHaveAttribute('alt', '');
    const described = await img({ alt: 'Zorro astronauta', sizes: '(min-width: 768px) 320px, 220px' });
    expect(described.el).toHaveAttribute('alt', 'Zorro astronauta');
    expect(described.el).toHaveAttribute('sizes', '(min-width: 768px) 320px, 220px');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await img({ alt: 'Zorro astronauta' });
    expect(await axeViolations(html)).toEqual([]);
  });
});
