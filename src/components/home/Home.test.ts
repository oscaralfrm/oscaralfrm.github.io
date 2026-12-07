import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { threeCards } from '../../../tests/fixtures/projects';
import Home from './Home.astro';

describe('<Home />', () => {
  it('tiene las 5 secciones del diseño, en orden', async () => {
    const { root } = await renderAstro(Home, { props: { lang: 'es', projects: threeCards() } });
    const ids = [...root.querySelectorAll(':scope > section')].map((s) => s.id);
    expect(ids).toEqual(['inicio', 'proyectos', 'marco', 'sobre-mi', 'contacto']);
  });

  it('en "Sobre mí" muestra la foto de Oscar (no el monograma)', async () => {
    const { root } = await renderAstro(Home, { props: { lang: 'es', projects: threeCards() } });
    const img = root.querySelector('#sobre-mi [data-photo] img')!;
    expect(img).toHaveAttribute('alt', 'Oscar Romero');
    expect(img.getAttribute('src')).toMatch(/oscar/);
  });

  it('pasa los proyectos a la grilla', async () => {
    const { root } = await renderAstro(Home, { props: { lang: 'es', projects: threeCards() } });
    expect(root.querySelectorAll('#projects-grid > li')).toHaveLength(3);
  });

  it('respeta el idioma en todas las secciones', async () => {
    const { root } = await renderAstro(Home, { props: { lang: 'en', projects: threeCards() } });
    const h2s = [...root.querySelectorAll('h2')].map((h) => h.textContent);
    expect(h2s).toEqual([
      'Questions worth answering',
      'Every step has a reason',
      'Data, with a purpose',
      'Shall we do something good with data?',
    ]);
  });

  it('marca para la aparición al scroll todo menos el hero, que ya está a la vista', async () => {
    const { root } = await renderAstro(Home, { props: { lang: 'es', projects: threeCards() } });
    expect(root.querySelector('#inicio [data-reveal]')).toBeNull();
    for (const id of ['proyectos', 'marco', 'sobre-mi', 'contacto']) {
      expect(root.querySelector(`#${id} [data-reveal]`)).not.toBeNull();
    }
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(Home, { props: { lang: 'es', projects: threeCards() } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
