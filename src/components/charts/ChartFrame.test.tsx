// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../tests/helpers/render-astro';
import ChartFrame from './ChartFrame';

const props = {
  title: 'Perfiles',
  summary: 'C2 concentra dos tercios.',
  tableToggle: 'Ver los datos',
  table: { caption: 'Perfiles', headers: ['Perfil', 'Registros'], rows: [['C2', '67,9 %'], ['C0', '17,3 %']] },
};

describe('<ChartFrame />', () => {
  it('es una figura con título y lectura principal en el figcaption', () => {
    render(<ChartFrame {...props}><div /></ChartFrame>);
    const figure = screen.getByRole('figure');
    expect(figure.querySelector('figcaption')).toHaveTextContent('Perfiles');
    expect(figure.querySelector('figcaption')).toHaveTextContent('C2 concentra dos tercios.');
  });

  it('la tabla de datos está plegada y se abre con su botón', async () => {
    const user = userEvent.setup();
    render(<ChartFrame {...props}><div /></ChartFrame>);
    const details = screen.getByRole('group');
    expect(details).not.toHaveAttribute('open');
    await user.click(screen.getByText('Ver los datos'));
    expect(details).toHaveAttribute('open');
    const table = screen.getByRole('table', { name: 'Perfiles' });
    expect(table.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(screen.getByRole('rowheader', { name: 'C2' })).toBeInTheDocument();
  });

  it('muestra la leyenda solo con 2 o más series, con forma además de color', () => {
    const { rerender, container } = render(<ChartFrame {...props}><div /></ChartFrame>);
    expect(container.querySelector('figure > ul')).toBeNull();

    rerender(
      <ChartFrame
        {...props}
        legend={[
          { label: 'F1 macro', color: '#2F8A3D', shape: 'circle' },
          { label: 'Recall C1', color: '#1D6FA0', shape: 'square' },
        ]}
      >
        <div />
      </ChartFrame>,
    );
    const items = container.querySelectorAll('figure > ul li');
    expect([...items].map((li) => li.textContent)).toEqual(['F1 macro', 'Recall C1']);
    expect(items[0].querySelector('circle')).not.toBeNull();
    expect(items[1].querySelector('rect')).not.toBeNull();
  });

  it('muestra la fuente, con enlace si hay href', () => {
    render(<ChartFrame {...props} source={{ label: 'Fuente: notebook', href: 'https://example.com' }}><div /></ChartFrame>);
    expect(screen.getByRole('link', { name: 'Fuente: notebook' })).toHaveAttribute('href', 'https://example.com');
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<ChartFrame {...props} source={{ label: 'Fuente' }}><div /></ChartFrame>);
    expect(await axeViolations(container.innerHTML)).toEqual([]);
  });
});
