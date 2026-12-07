// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../tests/helpers/render-astro';
import { techniquesChart } from '../../data/charts/hidrocarburos';
import { chartSeries } from '../../design/tokens';
import DotPlot from './DotPlot';

const { categories, series, data } = techniquesChart('es');
const props = {
  title: 'Técnicas de balanceo',
  summary: 'El submuestreo sube el recall de C1 pero baja el F1 macro.',
  categories,
  series,
  data,
  domain: [0.88, 0.98] as [number, number],
  format: 'decimal' as const,
  lang: 'es' as const,
  labels: { category: 'Técnica', tableToggle: 'Ver los datos' },
};

describe('<DotPlot />', () => {
  it('dibuja un SVG accesible', () => {
    const { container } = render(<DotPlot {...props} />);
    const svg = container.querySelector('[data-chart="dot"] svg')!;
    expect(svg.getAttribute('aria-label')).toMatch(/^Técnicas de balanceo\. /);
  });

  it('un punto por técnica y métrica', () => {
    const { container } = render(<DotPlot {...props} />);
    expect(container.querySelectorAll('[data-mark="dot"] path')).toHaveLength(8);
  });

  it('cada serie tiene su color en orden fijo y su forma (codificación secundaria)', () => {
    const { container } = render(<DotPlot {...props} />);
    const fills = new Set([...container.querySelectorAll('[data-mark="dot"] path')].map((p) => p.getAttribute('fill')));
    expect([...fills].sort()).toEqual([...chartSeries].sort());
    const legend = container.querySelectorAll('figure > ul li');
    expect([...legend].map((li) => li.textContent)).toEqual(series);
    expect(legend[0].querySelector('circle')).not.toBeNull();
    expect(legend[1].querySelector('rect')).not.toBeNull();
  });

  it('una línea por técnica une sus dos métricas', () => {
    const { container } = render(<DotPlot {...props} />);
    expect(container.querySelectorAll('[data-mark="rule"] line')).toHaveLength(4);
  });

  it('el eje usa el formato del idioma', () => {
    const { container } = render(<DotPlot {...props} />);
    const ticks = [...container.querySelectorAll('[data-mark="x-axis tick label"] text')].map((t) => t.textContent);
    expect(ticks.every((t) => /^0,\d{3}$/.test(t ?? ''))).toBe(true);
  });

  it('la tabla tiene una fila por técnica y una columna por métrica', () => {
    render(<DotPlot {...props} />);
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Técnica', ...series]);
    const submuestreo = screen.getByRole('rowheader', { name: 'Submuestreo' }).closest('tr')!;
    expect(submuestreo).toHaveTextContent('0,905');
    expect(submuestreo).toHaveTextContent('0,957');
  });

  it('rechaza más series que colores disponibles', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<DotPlot {...props} series={['a', 'b', 'c']} />)).toThrow(/hasta 2 series/);
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<DotPlot {...props} />);
    expect(await axeViolations(container.innerHTML)).toEqual([]);
  });
});

describe('<DotPlot /> en pantallas angostas', () => {
  // jsdom no calcula layout: se simula un contenedor de 360 px.
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(360);
  });
  afterEach(() => vi.restoreAllMocks());

  it('el eje x tiene solo 3 ticks (extremos y centro) para que las etiquetas no se pisen', () => {
    const { container } = render(<DotPlot {...props} />);
    const ticks = [...container.querySelectorAll('[data-mark="x-axis tick label"] text')].map((t) => t.textContent);
    expect(ticks).toEqual(['0,880', '0,930', '0,980']);
  });
});
