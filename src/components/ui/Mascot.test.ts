import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Mascot from './Mascot.astro';

const img = async (props: Record<string, unknown>) => {
  const { root, html } = await renderAstro(Mascot, { props });
  return { el: root.querySelector('img')!, html };
};

describe('<Mascot />', () => {
  it.each(['analyst1', 'analyst2', 'analyst3'] as const)('renderiza la pose %s', async (pose) => {
    const { el } = await img({ pose, alt: '', width: 300 });
    expect(el.dataset.mascot).toBe(pose);
  });

  it('sirve WebP optimizado con srcset 0.5x / 1x / 2x', async () => {
    const { el } = await img({ pose: 'analyst2', alt: 'x', width: 460 });
    const srcset = el.getAttribute('srcset')!;
    expect(srcset).toMatch(/230w/);
    expect(srcset).toMatch(/460w/);
    expect(srcset).toMatch(/920w/);
    expect(srcset).toMatch(/webp/);
    expect(el.getAttribute('sizes')).toBe('460px');
  });

  it('no genera anchos mayores que la imagen original', async () => {
    const { el } = await img({ pose: 'analyst2', alt: 'x', width: 1000 }); // original: 1254px
    expect(el.getAttribute('srcset')).not.toMatch(/2000w/);
  });

  it('declara width y height (evita saltos de layout)', async () => {
    const { el } = await img({ pose: 'analyst3', alt: '', width: 300 });
    expect(Number(el.getAttribute('width'))).toBeGreaterThan(0);
    expect(Number(el.getAttribute('height'))).toBeGreaterThan(0);
  });

  it('por defecto carga diferida; con priority, carga inmediata con prioridad alta', async () => {
    const lazy = await img({ pose: 'analyst1', alt: '', width: 300 });
    expect(lazy.el).toHaveAttribute('loading', 'lazy');
    expect(lazy.el).not.toHaveAttribute('fetchpriority');

    const eager = await img({ pose: 'analyst2', alt: 'x', width: 460, priority: true });
    expect(eager.el).toHaveAttribute('loading', 'eager');
    expect(eager.el).toHaveAttribute('fetchpriority', 'high');
  });

  it('respeta el alt (vacío = decorativa) y un sizes personalizado', async () => {
    const decorative = await img({ pose: 'analyst3', alt: '', width: 300 });
    expect(decorative.el).toHaveAttribute('alt', '');

    const described = await img({ pose: 'analyst2', alt: 'Zorro astronauta', width: 460, sizes: '(min-width: 768px) 460px, 260px' });
    expect(described.el).toHaveAttribute('alt', 'Zorro astronauta');
    expect(described.el).toHaveAttribute('sizes', '(min-width: 768px) 460px, 260px');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await img({ pose: 'analyst2', alt: 'Zorro astronauta', width: 460 });
    expect(await axeViolations(html)).toEqual([]);
  });
});
