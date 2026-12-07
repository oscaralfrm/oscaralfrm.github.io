import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import Framework from './Framework.astro';

const render = (lang: 'es' | 'en' = 'es') => renderAstro(Framework, { props: { lang } });

describe('<Framework />', () => {
  it('es la sección #marco, etiquetada por su H2', async () => {
    const { root } = await render();
    const section = root.querySelector('section#marco')!;
    expect(section).toHaveAttribute('aria-labelledby', 'framework-title');
    expect(section.querySelector('h2#framework-title')).toHaveTextContent('Cada etapa tiene un porqué');
  });

  it('lista las 6 fases del análisis de datos en orden, en una lista ordenada', async () => {
    const { root } = await render();
    const steps = [...root.querySelectorAll('ol > li h3')].map((h) => h.textContent);
    expect(steps).toEqual(['Preguntar', 'Preparar', 'Procesar', 'Analizar', 'Compartir', 'Actuar']);
    expect(root.querySelector('ol')).toHaveAttribute('role', 'list');
  });

  it('los números son decorativos (el orden ya lo da la lista) y usan gloss', async () => {
    const { root } = await render();
    const numbers = [...root.querySelectorAll('ol > li > span')];
    expect(numbers.map((n) => n.textContent?.trim())).toEqual(['1', '2', '3', '4', '5', '6']);
    numbers.forEach((n) => {
      expect(n).toHaveAttribute('aria-hidden', 'true');
      expect(n).toHaveClass('gloss');
    });
  });

  it('cada paso es una tarjeta de vidrio con su explicación', async () => {
    const { root } = await render();
    root.querySelectorAll('ol > li').forEach((li) => {
      expect(li).toHaveClass('glass');
      expect(li.querySelector('p')?.textContent?.length).toBeGreaterThan(10);
    });
  });

  it('en inglés traduce los pasos', async () => {
    const { root } = await render('en');
    expect(root.querySelector('ol > li h3')).toHaveTextContent('Ask');
    expect(root.querySelector('h2')).toHaveTextContent('Every step has a reason');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await render();
    expect(await axeViolations(html)).toEqual([]);
  });
});
