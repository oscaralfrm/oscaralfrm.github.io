import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import photo from '../../assets/mascot/analyst3.png'; // cualquier imagen sirve para probar la variante con foto
import About from './About.astro';

const render = (props: Record<string, unknown> = {}) => renderAstro(About, { props });

describe('<About />', () => {
  it('es la sección #sobre-mi, etiquetada por su H2', async () => {
    const { root } = await render();
    const section = root.querySelector('section#sobre-mi')!;
    expect(section).toHaveAttribute('aria-labelledby', 'about-title');
    expect(section.querySelector('h2#about-title')).toHaveTextContent('Software y datos, con propósito');
    expect(section).toHaveTextContent('03 · Sobre mí');
  });

  it('cuenta la historia con datos del CV', async () => {
    const { root } = await render();
    const text = root.querySelector('p')!.textContent!;
    expect(text).toContain('último año de Ingeniería en Sistemas de Información');
    expect(text).toContain('CIDS / intive / Bancor');
  });

  it('lista las áreas de interés en una lista etiquetada', async () => {
    const { root } = await render();
    const list = root.querySelector('ul[aria-label="Áreas de interés"]')!;
    expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual([
      'Data & Analytics',
      'Machine Learning',
      'Frontend',
      'Decisión multicriterio',
    ]);
  });

  it('sin foto muestra un monograma decorativo', async () => {
    const { root } = await render();
    const frame = root.querySelector('[data-photo]')!;
    expect(frame.querySelector('img')).toBeNull();
    expect(frame.querySelector('span')).toHaveAttribute('aria-hidden', 'true');
    expect(frame).toHaveTextContent('OR');
  });

  it('con foto la muestra optimizada y con alt', async () => {
    const { root } = await render({ photo });
    const img = root.querySelector('[data-photo] img')!;
    expect(img).toHaveAttribute('alt', 'Oscar Romero');
    expect(img.getAttribute('srcset')).toMatch(/260w/);
    expect(root.querySelector('[data-photo] span')).toBeNull();
  });

  it('en inglés traduce todo', async () => {
    const { root } = await render({ lang: 'en' });
    expect(root.querySelector('h2')).toHaveTextContent('Software and data, with a purpose');
    expect(root.querySelector('ul')).toHaveAttribute('aria-label', 'Areas of interest');
  });

  it('no tiene violaciones de accesibilidad (con y sin foto)', async () => {
    expect(await axeViolations((await render()).html)).toEqual([]);
    expect(await axeViolations((await render({ photo })).html)).toEqual([]);
  });
});
