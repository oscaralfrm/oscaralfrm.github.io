import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Button from './Button.astro';

describe('<Button />', () => {
  it('renderiza un <a> cuando recibe href', async () => {
    const { root } = await renderAstro(Button, { props: { href: '#proyectos' }, slots: { default: 'Ver proyectos' } });
    const link = root.querySelector('a');
    expect(link).not.toBeNull();
    expect(link).toHaveAttribute('href', '#proyectos');
    expect(link).toHaveTextContent('Ver proyectos');
    expect(root.querySelector('button')).toBeNull();
  });

  it('renderiza un <button type="button"> por defecto cuando no hay href', async () => {
    const { root } = await renderAstro(Button, { slots: { default: 'Enviar' } });
    expect(root.querySelector('button')).toHaveAttribute('type', 'button');
  });

  it('respeta el type explícito', async () => {
    const { root } = await renderAstro(Button, { props: { type: 'submit' }, slots: { default: 'Enviar' } });
    expect(root.querySelector('button')).toHaveAttribute('type', 'submit');
  });

  it('usa la variante primary (gloss) por defecto', async () => {
    const { root } = await renderAstro(Button, { props: { href: '#' }, slots: { default: 'x' } });
    const el = root.querySelector('a')!;
    expect(el.dataset.variant).toBe('primary');
    expect(el).toHaveClass('gloss');
  });

  it.each([
    ['glass', 'glass'],
    ['outline', 'border'],
    ['lime', 'bg-lima'],
  ] as const)('aplica la variante %s', async (variant, expectedClass) => {
    const { root } = await renderAstro(Button, { props: { href: '#', variant }, slots: { default: 'x' } });
    expect(root.querySelector('a')).toHaveClass(expectedClass);
    expect(root.querySelector('a')).not.toHaveClass('gloss');
  });

  it('tiene un área táctil mínima de 44px (min-h-11 o más)', async () => {
    const { root } = await renderAstro(Button, { props: { size: 'sm' }, slots: { default: 'x' } });
    expect(root.querySelector('button')?.className).toMatch(/min-h-1[1-9]/);
  });

  it('pasa atributos extra (download, aria-label) y suma clases', async () => {
    const { root } = await renderAstro(Button, {
      props: { href: '/cv.pdf', download: true, 'aria-label': 'Descargar CV en PDF', class: 'w-full' },
      slots: { default: 'CV' },
    });
    const link = root.querySelector('a')!;
    expect(link).toHaveAttribute('download');
    expect(link).toHaveAttribute('aria-label', 'Descargar CV en PDF');
    expect(link).toHaveClass('w-full');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Button, { props: { href: '#x' }, slots: { default: 'Ver proyectos' } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
