// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { axeViolations } from '../../../tests/helpers/render-astro';
import ProjectFilter, { formatCount } from './ProjectFilter';

const labels = {
  group: 'Filtrar proyectos por área',
  all: 'Todos',
  countOne: 'Se muestra 1 proyecto',
  countMany: 'Se muestran {n} proyectos',
};
const options = [
  { value: 'analysis', label: 'Análisis' },
  { value: 'ml', label: 'Machine Learning' },
  { value: 'nlp', label: 'NLP' },
];

// La grilla que el filtro controla vive fuera del componente, como en la página real.
let grid: HTMLUListElement;
beforeEach(() => {
  grid = document.createElement('ul');
  grid.id = 'grid';
  grid.innerHTML = `
    <li data-area="analysis">Olist</li>
    <li data-area="ml">Hidro</li>
    <li data-area="nlp">ONU</li>
    <li data-area="analysis">WFP</li>`;
  document.body.append(grid);
});
afterEach(() => grid.remove());

const visible = () => [...grid.querySelectorAll('li')].filter((li) => !li.hidden).map((li) => li.textContent);

const setup = () => {
  const user = userEvent.setup();
  render(<ProjectFilter options={options} targetId="grid" labels={labels} />);
  return { user };
};

describe('formatCount', () => {
  it('usa singular y plural', () => {
    expect(formatCount(1, labels)).toBe('Se muestra 1 proyecto');
    expect(formatCount(3, labels)).toBe('Se muestran 3 proyectos');
    expect(formatCount(0, labels)).toBe('Se muestran 0 proyectos');
  });
});

describe('<ProjectFilter />', () => {
  it('muestra "Todos" + una opción por área, dentro de un grupo etiquetado', () => {
    setup();
    const group = screen.getByRole('group', { name: labels.group });
    expect(group.querySelectorAll('button')).toHaveLength(4);
  });

  it('arranca con "Todos" activo y todas las tarjetas visibles', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveClass('gloss');
    expect(visible()).toEqual(['Olist', 'Hidro', 'ONU', 'WFP']);
  });

  it('filtra por área y marca el botón activo', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Análisis' }));
    expect(visible()).toEqual(['Olist', 'WFP']);
    expect(screen.getByRole('button', { name: 'Análisis' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('"Todos" vuelve a mostrar todo', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'NLP' }));
    expect(visible()).toEqual(['ONU']);
    await user.click(screen.getByRole('button', { name: 'Todos' }));
    expect(visible()).toHaveLength(4);
  });

  it('no anuncia nada al cargar, y anuncia la cantidad al filtrar', async () => {
    const { user } = setup();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await user.click(screen.getByRole('button', { name: 'Machine Learning' }));
    expect(screen.getByRole('status')).toHaveTextContent('Se muestra 1 proyecto');
    await user.click(screen.getByRole('button', { name: 'Análisis' }));
    expect(screen.getByRole('status')).toHaveTextContent('Se muestran 2 proyectos');
  });

  it('se puede usar con teclado', async () => {
    const { user } = setup();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Análisis' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(visible()).toEqual(['Olist', 'WFP']);
  });

  it('no falla si la grilla no existe', () => {
    grid.remove();
    expect(() => render(<ProjectFilter options={options} targetId="nada" labels={labels} />)).not.toThrow();
  });

  it('los botones miden al menos 44px de alto', () => {
    setup();
    screen.getAllByRole('button').forEach((b) => expect(b).toHaveClass('min-h-11'));
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<ProjectFilter options={options} targetId="grid" labels={labels} />);
    expect(await axeViolations(container.innerHTML)).toEqual([]);
  });
});
