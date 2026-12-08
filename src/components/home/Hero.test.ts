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
    expect(badge.querySelector('.md\\:hidden')).toHaveTextContent('Pasantías · Part-time · Full-time');
    expect(badge.querySelector('.md\\:inline')).toHaveTextContent('Abierto a pasantías y trabajos part-time o full-time · Córdoba / Remoto');
  });

  it('tiene 2 CTAs: proyectos (gloss, principal) y CV (glass, abre el PDF en otra pestaña)', async () => {
    const { root } = await render();
    const projects = linkByText(root, 'Ver proyectos');
    const cv = linkByText(root, 'Ver CV');
    expect(projects).toHaveAttribute('href', '#proyectos');
    expect(projects).toHaveClass('gloss');
    expect(cv).toHaveAttribute('href', site.cv.es);
    expect(cv).not.toHaveAttribute('download');
    expect(cv).toHaveAttribute('target', '_blank');
    expect(cv).toHaveAttribute('rel', 'noopener');
    expect(cv).toHaveTextContent('(se abre en una pestaña nueva)');
    expect(cv).toHaveClass('glass');
    // Brillo solo en la acción principal (§4.4)
    expect(root.querySelectorAll('a.gloss')).toHaveLength(1);
  });

  it('lista el stack como chips dentro de una lista etiquetada', async () => {
    const { root } = await render();
    const list = root.querySelector('ul[aria-label="Stack principal"]')!;
    expect([...list.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual([...site.stack]);
  });

  it('incluye la ventana de notebook con un gráfico accesible (solo escritorio)', async () => {
    const { root } = await render();
    const notebook = root.querySelector('[data-notebook]')!;
    expect(notebook).toHaveClass('hidden', 'md:block');
    expect(notebook).toHaveTextContent('analisis.ipynb');
    expect(notebook.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toMatch(/Gráfico de líneas/);
  });

  it('no muestra ninguna mascota (la única va en el footer)', async () => {
    const { root } = await render();
    expect(root.querySelector('[data-mascot]')).toBeNull();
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

  it('en inglés traduce textos, el gráfico y abre el CV en inglés', async () => {
    const { root } = await render('en');
    expect(root.querySelector('h1')).toHaveTextContent('Data for decisions that make things better.');
    expect(root.querySelector('ul[aria-label="Main stack"]')).not.toBeNull();
    expect(linkByText(root, 'View résumé')).toHaveAttribute('href', site.cv.en);
    expect(root.querySelector('[data-notebook] svg')?.getAttribute('aria-label')).toMatch(/Illustrative line chart/);
  });

  it('la ventana del notebook no lleva la leyenda "Vista previa ilustrativa"', async () => {
    const { root } = await render();
    expect(root.querySelector('[data-notebook]')).not.toHaveTextContent(/Vista previa ilustrativa/);
  });

  it.each(['es', 'en'] as const)('no tiene violaciones de accesibilidad (%s)', async (lang) => {
    const { html } = await render(lang);
    expect(await axeViolations(html)).toEqual([]);
  });
});
