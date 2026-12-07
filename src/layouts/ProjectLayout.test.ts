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
    expect(document.querySelector('.prose-aero h2')).toHaveTextContent('1. Preguntar');
  });

  it('analyst1 acompaña la cabecera (solo en pantallas anchas) y es decorativo', async () => {
    const { document } = await render();
    const slot = document.querySelector('header [data-case-mascot="header"]')!;
    expect(slot).toHaveClass('hidden', 'lg:block');
    const img = slot.querySelector('img[data-mascot="analyst1"]')!;
    expect(img).toHaveAttribute('alt', '');
  });

  it('analyst2 va arriba del contenido, antes de "1. Preguntar"', async () => {
    const { document } = await render();
    const prose = document.querySelector('.prose-aero')!;
    const first = prose.firstElementChild!;
    expect(first).toHaveAttribute('data-case-mascot', 'content');
    expect(first.querySelector('img[data-mascot="analyst2"]')).toHaveAttribute('alt', '');
    expect(first.nextElementSibling).toHaveTextContent('1. Preguntar');
  });

  it.each(['es', 'en'] as const)('no tiene violaciones de accesibilidad (%s)', async (lang) => {
    const { html } = await render({ repo: 'https://github.com/example/olist' }, lang);
    expect(await axeViolations(html)).toEqual([]);
  });
});
