import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { projectCard } from '../../../tests/fixtures/projects';
import ProjectCard from './ProjectCard.astro';

const render = (over = {}, lang: 'es' | 'en' = 'es') =>
  renderAstro(ProjectCard, { props: { project: projectCard(over), lang } });

describe('<ProjectCard />', () => {
  it('es un article de vidrio etiquetado por su título (H3)', async () => {
    const { root } = await render();
    const article = root.querySelector('article')!;
    const h3 = article.querySelector('h3')!;
    expect(article).toHaveClass('glass');
    expect(article).toHaveAttribute('aria-labelledby', h3.id);
    expect(h3).toHaveTextContent('Olist: qué hace feliz a un cliente');
  });

  it('muestra la portada según cover', async () => {
    const { root } = await render({ cover: 'line' });
    expect(root.querySelector('[data-cover="line"]')).not.toBeNull();
  });

  it('muestra área · dominio y estado como badges traducidos, con su tono', async () => {
    const { root } = await render({ area: 'ml', domain: 'Energía', status: 'academic' });
    const badges = root.querySelectorAll<HTMLElement>('[data-tone]');
    expect(badges[0]).toHaveTextContent('Machine Learning · Energía');
    expect(badges[0].dataset.tone).toBe('teal');
    expect(badges[1]).toHaveTextContent('Proyecto académico');
    expect(badges[1].dataset.tone).toBe('indigo');
  });

  it('muestra resumen y stack', async () => {
    const { root } = await render();
    expect(root).toHaveTextContent('Entregas, reseñas y categorías.');
    expect(root).toHaveTextContent('pandas · SQL · Plotly');
  });

  it('"Ver caso" lleva a la página del proyecto y su nombre accesible incluye el título', async () => {
    const { root } = await render();
    const link = root.querySelector('a[href="/proyectos/olist/"]')!;
    expect(link.textContent?.replace(/\s+/g, ' ')).toContain('Ver caso: Olist: qué hace feliz a un cliente');
    expect(link).toHaveClass('min-h-11');
  });

  it('"Ver caso" es un botón verde (principal) y sin flecha', async () => {
    const { root } = await render();
    const link = root.querySelector('a[href="/proyectos/olist/"]')!;
    expect(link).toHaveAttribute('data-variant', 'primary');
    expect(link).toHaveClass('gloss', 'rounded-full');
    expect(link.textContent).not.toContain('→');
  });

  it('el enlace al repositorio aparece solo si hay repo', async () => {
    const without = await render();
    expect([...without.root.querySelectorAll('a')].some((a) => a.textContent?.includes('Repositorio'))).toBe(false);

    const withRepo = await render({ repo: 'https://github.com/example/olist' });
    const repo = withRepo.root.querySelector('a[href="https://github.com/example/olist"]')!;
    expect(repo).toHaveTextContent('Repositorio');
    expect(repo).toHaveAttribute('rel', 'noopener');
    // Botón de otro color que el del caso.
    expect(repo).toHaveAttribute('data-variant', 'lime');
    expect(repo).toHaveClass('bg-lima', 'rounded-full');
  });

  it('en inglés traduce etiquetas', async () => {
    const { root } = await render({ status: 'done' }, 'en');
    expect(root).toHaveTextContent('Analysis · E-commerce');
    expect(root).toHaveTextContent('Completed');
    expect(root).toHaveTextContent('Read the case');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await render({ repo: 'https://github.com/example/olist' });
    expect(await axeViolations(html)).toEqual([]);
  });
});
