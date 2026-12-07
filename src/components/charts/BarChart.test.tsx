// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../tests/helpers/render-astro';
import { chartSeries } from '../../design/tokens';
import BarChart from './BarChart';

const props = {
  title: 'Perfiles de pozo',
  summary: 'C2 concentra dos tercios de los registros.',
  data: [
    { label: 'C2 · Convencional maduro', value: 0.6792 },
    { label: 'C0 · Convencional, bajo water cut', value: 0.1725 },
    { label: 'C1 · Alto GOR', value: 0.0681 },
  ],
  format: 'percent' as const,
  lang: 'es' as const,
  labels: { category: 'Perfil', value: 'Registros', tableToggle: 'Ver los datos' },
};

// Según la versión de ICU, es-AR escribe '67,9 %' o '67,9%': normalizamos a la forma con espacio.
const norm = (s: string | null | undefined) =>
  (s ?? '').replace(/[  ]/g, ' ').replace(/(\d)%/g, '$1 %');

describe('<BarChart />', () => {
  it('dibuja un SVG accesible con título y lectura principal', () => {
    const { container } = render(<BarChart {...props} />);
    const svg = container.querySelector('[data-chart="bar"] svg')!;
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg.getAttribute('aria-label')).toBe('Perfiles de pozo. C2 concentra dos tercios de los registros.');
  });

  it('una barra por dato, todas del primer color de serie, con el extremo redondeado', () => {
    const { container } = render(<BarChart {...props} />);
    const bars = container.querySelectorAll('[data-chart="bar"] svg [data-mark="bar"] path, [data-chart="bar"] svg [data-mark="bar"] rect');
    expect(bars).toHaveLength(3);
    expect(container.querySelector('[data-mark="bar"]')?.getAttribute('fill')).toBe(chartSeries[0]);
  });

  it('cada barra lleva su valor formateado como etiqueta directa', () => {
    const { container } = render(<BarChart {...props} />);
    const texts = [...container.querySelectorAll('[data-chart="bar"] svg text')].map((t) => norm(t.textContent));
    expect(texts).toEqual(expect.arrayContaining(['67,9 %', '17,3 %', '6,8 %']));
  });

  it('respeta el orden de los datos', () => {
    const { container } = render(<BarChart {...props} />);
    const ticks = [...container.querySelectorAll('[data-mark="y-axis tick label"] text')].map((t) => t.textContent);
    expect(ticks).toEqual(props.data.map((d) => d.label));
  });

  it('la tabla de datos repite los mismos valores', () => {
    render(<BarChart {...props} />);
    const rows = screen.getAllByRole('row').slice(1).map((r) => norm(r.textContent));
    expect(rows).toEqual(['C2 · Convencional maduro67,9 %', 'C0 · Convencional, bajo water cut17,3 %', 'C1 · Alto GOR6,8 %']);
  });

  it('formatea en inglés', () => {
    const { container } = render(<BarChart {...props} lang="en" />);
    const texts = [...container.querySelectorAll('[data-chart="bar"] svg text')].map((t) => t.textContent);
    expect(texts).toContain('67.9%');
  });

  it('una sola serie no muestra leyenda', () => {
    const { container } = render(<BarChart {...props} />);
    expect(container.querySelector('figure > ul')).toBeNull();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<BarChart {...props} />);
    expect(await axeViolations(container.innerHTML)).toEqual([]);
  });
});

describe('<BarChart /> en pantallas angostas', () => {
  // jsdom no calcula layout: se simula un contenedor de 360 px.
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(360);
  });
  afterEach(() => vi.restoreAllMocks());

  it('sin eje y: el nombre de cada categoría va como texto arriba de su barra', () => {
    const { container } = render(<BarChart {...props} />);
    const svg = container.querySelector('[data-chart="bar"] svg')!;
    expect(svg.querySelector('[data-mark="y-axis tick label"]')).toBeNull();
    const texts = [...svg.querySelectorAll('text')].map((t) => t.textContent);
    props.data.forEach((d) => expect(texts).toContain(d.label));
  });

  it('las filas son más altas para que la etiqueta entre sin pisar la barra', () => {
    const { container } = render(<BarChart {...props} />);
    const svg = container.querySelector('[data-chart="bar"] svg')!;
    expect(Number(svg.getAttribute('height'))).toBe(props.data.length * 60 + 28);
  });
});
