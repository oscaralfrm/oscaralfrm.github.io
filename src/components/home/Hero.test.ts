import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { site } from '../../data/site';
import Hero from './Hero.astro';

const render = (lang: 'es' | 'en' = 'es') => renderAstro(Hero, { props: { lang } });
const linkByText = (root: HTMLElement, text: string) =>
  [...root.querySelectorAll('a')].find((a) => a.textContent?.includes(text))!;

describe('<Hero />', () => {
  it('es la sección #inicio, etiquetada por su H1', async () => {
    const { root } = await render();
    const section = root.querySelector('section#inicio')!;
    expect(section).toHaveAttribute('aria-labelledby', 'hero-title');
    expect(section.querySelector('h1#hero-title')).not.toBeNull();
    expect(section).toHaveClass('sky');
  });

  it('el título resalta "algo mejor" con hoja-600 (texto grande)', async () => {
    const { root } = await render();
    const h1 = root.querySelector('h1')!;
    expect(h1).toHaveTextContent('Datos para decisiones que dejan algo mejor.');
    expect(h1.querySelector('span')).toHaveTextContent('algo mejor');
    expect(h1.querySelector('span')).toHaveClass('text-hoja-600');
  });

  it('muestra el estado completo en escritorio y el corto en mobile', async () => {
    const { root } = await render();
    const badge = root.querySelector('.glass.rounded-full')!;
    expect(badge.querySelector('.md\\:hidden')).toHaveTextContent('Abierto a pasantías · Remoto');
    expect(badge.querySelector('.md\\:inline')).toHaveTextContent('Córdoba / Remoto');
  });

  it('tiene 2 CTAs: proyectos (gloss, principal) y CV (glass, descarga)', async () => {
    const { root } = await render();
    const projects = linkByText(root, 'Ver proyectos');
    const cv = linkByText(root, 'Descargar CV');
    expect(projects).toHaveAttribute('href', '#proyectos');
    expect(projects).toHaveClass('gloss');
    expect(cv).toHaveAttribute('href', site.cv.es);
    expect(cv).toHaveAttribute('download');
    expect(cv).toHaveClass('glass');
    // Brillo solo en la acción principal (§4.4)
    expect(root.querySelectorAll('a.gloss')).toHaveLength(1);
  });

  it('lista el stack como chips dentro de una lista etiquetada', async () => {
    const { root } = await render();
    const list = root.querySelector('ul[aria-label="Stack principal"]')!;
    expect([...list.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual([...site.stack]);
  });

  it('acompaña el texto con la mascota de la laptop, descrita y con carga prioritaria', async () => {
    const { root } = await render();
    const img = root.querySelector('[data-hero-art] img')!;
    expect(img).toHaveAttribute('data-mascot', 'analyst2');
    expect(img.getAttribute('alt')).toMatch(/zorro astronauta/i);
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('fetchpriority', 'high');
  });

  it('las burbujas son decorativas y no hay más de 4 por tamaño de pantalla', async () => {
    const { root } = await render();
    const bubbles = [...root.querySelectorAll('.bubble')];
    bubbles.forEach((b) => expect(b).toHaveAttribute('aria-hidden', 'true'));
    expect(bubbles.filter((b) => b.classList.contains('md:block'))).toHaveLength(4);
    expect(bubbles.filter((b) => b.classList.contains('md:hidden')).length).toBeLessThanOrEqual(4);
  });

  it('incluye el pasto (una versión por tamaño de pantalla)', async () => {
    const { root } = await render();
    expect(root.querySelectorAll('svg[aria-hidden="true"][preserveAspectRatio="none"]')).toHaveLength(2);
  });

  it('en inglés traduce textos, alt de la mascota y descarga el CV en inglés', async () => {
    const { root } = await render('en');
    expect(root.querySelector('h1')).toHaveTextContent('Data for decisions that make things better.');
    expect(root.querySelector('ul[aria-label="Main stack"]')).not.toBeNull();
    expect(linkByText(root, 'Download résumé')).toHaveAttribute('href', site.cv.en);
    expect(root.querySelector('[data-hero-art] img')?.getAttribute('alt')).toMatch(/astronaut fox/i);
  });

  it.each(['es', 'en'] as const)('no tiene violaciones de accesibilidad (%s)', async (lang) => {
    const { html } = await render(lang);
    expect(await axeViolations(html)).toEqual([]);
  });
});
