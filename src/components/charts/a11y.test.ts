// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { finalizeChartA11y } from './a11y';

describe('finalizeChartA11y', () => {
  const svg = () => {
    const div = document.createElement('div');
    div.innerHTML = `<svg aria-label="Gráfico"><g aria-label="bar"><rect/></g><g aria-label="x-axis tick" aria-description="d"></g></svg>`;
    return div.firstElementChild!;
  };

  it('deja el nombre accesible solo en el svg, con role="img"', () => {
    const el = finalizeChartA11y(svg());
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Gráfico');
    expect(el.querySelectorAll('[aria-label], [aria-description]')).toHaveLength(0);
  });

  it('conserva las etiquetas internas como data-mark', () => {
    const el = finalizeChartA11y(svg());
    expect([...el.querySelectorAll('[data-mark]')].map((n) => n.getAttribute('data-mark'))).toEqual(['bar', 'x-axis tick']);
  });
});
