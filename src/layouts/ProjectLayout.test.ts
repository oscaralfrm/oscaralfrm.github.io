import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../tests/helpers/render-astro';
import { projectData } from '../../tests/fixtures/projects';
import ProjectLayout from './ProjectLayout.astro';

const render = (over = {}, lang: 'es' | 'en' = 'es') =>
  renderAstro(ProjectLayout, {
    props: { project: projectData(over), lang },
    request: new Request(`https://oscaralfrm.github.io${lang === 'en' ? '/en' : ''}/proyectos/olist/`),
    slots: { default: '<h2>1. Preguntar</h2><p>Contenido del caso.</p>' },
  });

describe('<ProjectLayout />', () => {
  it('usa título y resumen del proyecto para el <title> y la meta description', async () => {
    const { document } = await render();
    expect(document.title).toBe('Olist: qué hace feliz a un cliente · Oscar Romero');
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', 'Entregas, reseñas y categorías.');
  });

  it('el proyecto es un article con un solo H1 y la pregunta como bajada', async () => {
    const { document } = await render();
    const article = document.querySelector('main article')!;
    expect(article).toHaveAttribute('aria-labelledby', 'project-title');
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(article.querySelector('h1')).toHaveTextContent('Olist: qué hace feliz a un cliente');
    expect(article.textContent).toContain('La pregunta: ¿Qué factores explican la satisfacción?');
  });

  it('el enlace "Volver" lleva a la sección de proyectos del idioma', async () => {
    const es = await render();
    expect([...es.document.querySelectorAll('a')].find((a) => a.textContent?.includes('Volver'))).toHaveAttribute(
      'href',
      '/#proyectos',
    );
    const en = await render({}, 'en');
    expect([...en.document.querySelectorAll('a')].find((a) => a.textContent?.includes('Back'))).toHaveAttribute(
      'href',
      '/en/#proyectos',
    );
  });

  it('muestra badges, año y stack', async () => {
    const { document } = await render({ year: 2025 });
    const header = document.querySelector('article > header')!;
    expect(header.querySelectorAll('[data-tone]')).toHaveLength(2);
    expect(header.querySelector('dl')).toHaveTextContent('2025');
    expect([...header.querySelectorAll('dd .font-mono')].map((c) => c.textContent?.trim())).toEqual(['pandas', 'SQL', 'Plotly']);
  });

  it('un proyecto individual no muestra equipo', async () => {
    const { document } = await render();
    expect(document.querySelector('[data-team]')).toBeNull();
  });

  it('un proyecto en equipo muestra cuántas personas lo hicieron', async () => {
    const { document, html } = await render({ teamSize: 8 });
    expect(document.querySelector('[data-team]')).toHaveTextContent(/Equipo\s*8 personas/);
    expect(await axeViolations(html)).toEqual([]);
  });

  it('sin enlaces no renderiza la lista de enlaces', async () => {
    const { document } = await render();
    expect(document.querySelector('ul[aria-label="Enlaces del proyecto"]')).toBeNull();
  });

  it('con enlaces, solo el primero es la acción principal (gloss)', async () => {
    const { document } = await render({
      repo: 'https://github.com/example/olist',
      notebook: 'https://www.kaggle.com/code/example/olist',
    });
    const links = [...document.querySelectorAll('ul[aria-label="Enlaces del proyecto"] a')];
    expect(links.map((a) => [a.textContent?.trim(), a.getAttribute('data-variant')])).toEqual([
      ['Repositorio', 'primary'],
      ['Notebook', 'glass'],
    ]);
  });

  it('el contenido va dentro del contenedor de prosa', async () => {
    const { document } = await render();
    expect(document.querySelector('.prose-aero > h2')).toHaveTextContent('1. Preguntar');
  });

  it('la cabecera no lleva mascota', async () => {
    const { document } = await render();
    expect(document.querySelector('header img[data-mascot]')).toBeNull();
  });

  it('antes de "1. Preguntar": analyst2 y, debajo, la tarjeta de contexto', async () => {
    const { document } = await render({ context: 'Contexto de prueba del problema.' });
    const intro = document.querySelector('.prose-aero')!.firstElementChild!;
    expect(intro).toHaveAttribute('data-case-intro');
    const [mascot, card] = [...intro.children];
    expect(mascot).toHaveAttribute('data-mascot', 'analyst2');
    expect(mascot).toHaveAttribute('alt', '');
    expect(card).toHaveAttribute('data-context');
    expect(card).toHaveAttribute('aria-labelledby', 'project-context-title');
    expect(card.querySelector('h2')).toHaveTextContent('Contexto');
    expect(card).toHaveTextContent('Contexto de prueba del problema.');
    expect(intro.nextElementSibling).toHaveTextContent('1. Preguntar');
  });

  it('en inglés la tarjeta se titula "Context"', async () => {
    const { document } = await render({}, 'en');
    expect(document.querySelector('[data-context] h2')).toHaveTextContent('Context');
  });

  it.each(['es', 'en'] as const)('no tiene violaciones de accesibilidad (%s)', async (lang) => {
    const { html } = await render({ repo: 'https://github.com/example/olist' }, lang);
    expect(await axeViolations(html)).toEqual([]);
  });
});
