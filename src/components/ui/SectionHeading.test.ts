import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import SectionHeading from './SectionHeading.astro';

const base = { id: 'proyectos-title', title: 'Preguntas que valen la pena' };

describe('<SectionHeading />', () => {
  it('renderiza un H2 con el id para aria-labelledby', async () => {
    const { root } = await renderAstro(SectionHeading, { props: base });
    const h2 = root.querySelector('h2')!;
    expect(h2).toHaveTextContent(base.title);
    expect(h2.id).toBe('proyectos-title');
  });

  it('muestra el eyebrow solo si se pasa', async () => {
    const without = await renderAstro(SectionHeading, { props: base });
    expect(without.root.querySelector('span')).toBeNull();

    const withEyebrow = await renderAstro(SectionHeading, { props: { ...base, eyebrow: '01 · Proyectos' } });
    const eyebrow = withEyebrow.root.querySelector('span')!;
    expect(eyebrow).toHaveTextContent('01 · Proyectos');
    expect(eyebrow).toHaveClass('font-mono', 'uppercase');
  });

  it('el eyebrow usa hoja-700 (texto chico con contraste AA) en tono oscuro', async () => {
    const { root } = await renderAstro(SectionHeading, { props: { ...base, eyebrow: 'x' } });
    expect(root.querySelector('span')).toHaveClass('text-hoja-700');
  });

  it('muestra la descripción solo si se pasa', async () => {
    const without = await renderAstro(SectionHeading, { props: base });
    expect(without.root.querySelector('p')).toBeNull();

    const withDesc = await renderAstro(SectionHeading, { props: { ...base, description: 'Bajada' } });
    expect(withDesc.root.querySelector('p')).toHaveTextContent('Bajada');
  });

  it('en tono light (sobre fondo bosque) usa texto claro', async () => {
    const { root } = await renderAstro(SectionHeading, { props: { ...base, tone: 'light', eyebrow: 'x' } });
    expect(root.querySelector('h2')).toHaveClass('text-white!');
    expect(root.querySelector('span')).toHaveClass('text-lima');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(SectionHeading, { props: { ...base, eyebrow: '01', description: 'd' } });
    expect(await axeViolations(html)).toEqual([]);
  });
});
