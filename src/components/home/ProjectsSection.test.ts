import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { projectCard, threeCards } from '../../../tests/fixtures/projects';
import ProjectsSection from './ProjectsSection.astro';

const render = (projects = threeCards(), lang: 'es' | 'en' = 'es') =>
  renderAstro(ProjectsSection, { props: { projects, lang } });

describe('<ProjectsSection />', () => {
  it('es la sección #proyectos, etiquetada por su H2', async () => {
    const { root } = await render();
    const section = root.querySelector('section#proyectos')!;
    expect(section).toHaveAttribute('aria-labelledby', 'projects-title');
    expect(section.querySelector('h2#projects-title')).toHaveTextContent('Preguntas que valen la pena');
    expect(section).toHaveTextContent('01 · Proyectos');
  });

  it('renderiza una tarjeta por proyecto, en el orden recibido, con su área en data-area', async () => {
    const { root } = await render();
    const items = [...root.querySelectorAll('#projects-grid > li')];
    expect(items.map((li) => li.getAttribute('data-area'))).toEqual(['analysis', 'ml', 'nlp']);
    expect(items.map((li) => li.querySelector('h3')?.textContent)).toEqual([
      'Olist: qué hace feliz a un cliente',
      'Petróleo y gas',
      'ONU',
    ]);
  });

  it('las tarjetas aparecen escalonadas por columna (de a tres)', async () => {
    const six = [...threeCards(), ...threeCards()].map((p, i) => ({ ...p, slug: `${p.slug}-${i}` }));
    const { root } = await render(six);
    const delays = [...root.querySelectorAll('#projects-grid > li')].map((li) => li.getAttribute('data-reveal-delay'));
    expect(delays).toEqual(['0', '0.08', '0.16', '0', '0.08', '0.16']);
  });

  it('incluye el filtro como isla con una opción por área presente', async () => {
    const { root } = await render();
    const island = root.querySelector('astro-island')!;
    expect(island.getAttribute('client')).toBe('visible');
    const buttons = [...island.querySelectorAll('button')].map((b) => b.textContent);
    expect(buttons).toEqual(['Todos', 'Análisis', 'Machine Learning', 'NLP']);
  });

  it('no muestra el filtro si todos los proyectos son de la misma área', async () => {
    const { root } = await render([projectCard(), projectCard({ slug: 'otro', href: '/proyectos/otro/' })]);
    expect(root.querySelector('astro-island')).toBeNull();
  });

  it('la grilla es responsive y no desborda en pantallas de 300px o menos', async () => {
    const { root } = await render();
    expect(root.querySelector('#projects-grid')?.className).toContain('minmax(min(300px,100%),1fr)');
  });

  it('en inglés traduce encabezado y filtro', async () => {
    const { root } = await render(threeCards(), 'en');
    expect(root.querySelector('h2')).toHaveTextContent('Questions worth answering');
    expect(root.querySelector('[role="group"]')).toHaveAttribute('aria-label', 'Filter projects by area');
  });

  it.each(['es', 'en'] as const)('no tiene violaciones de accesibilidad (%s)', async (lang) => {
    const { html } = await render(threeCards(), lang);
    expect(await axeViolations(html)).toEqual([]);
  });
});
