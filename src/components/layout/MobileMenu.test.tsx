// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../tests/helpers/render-astro';
import MobileMenu from './MobileMenu';

const props = {
  links: [
    { href: '#proyectos', label: 'Proyectos' },
    { href: '#contacto', label: 'Contacto' },
  ],
  cta: { href: '#contacto', label: 'Contactar' },
  labels: { open: 'Abrir menú', close: 'Cerrar menú', nav: 'Menú' },
};

const setup = () => {
  const user = userEvent.setup();
  const utils = render(<MobileMenu {...props} />);
  const button = screen.getByRole('button', { name: 'Abrir menú' });
  return { user, button, ...utils };
};

describe('<MobileMenu />', () => {
  it('arranca cerrado', () => {
    const { button } = setup();
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('el botón controla el panel (aria-controls apunta al nav)', () => {
    const { button, container } = setup();
    const panel = container.querySelector('nav')!;
    expect(button).toHaveAttribute('aria-controls', panel.id);
  });

  it('abre con click, muestra los enlaces y cambia la etiqueta del botón', async () => {
    const { user, button } = setup();
    await user.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAccessibleName('Cerrar menú');
    const nav = screen.getByRole('navigation', { name: 'Menú' });
    expect(nav).toBeVisible();
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '#proyectos');
    expect(screen.getByRole('link', { name: 'Contactar' })).toHaveClass('gloss');
  });

  it('el panel es casi opaco para que no se lea el contenido de abajo', async () => {
    const { user, button } = setup();
    await user.click(button);
    expect(screen.getByRole('navigation')).toHaveClass('bg-white/95!');
  });

  it('cierra con un segundo click', async () => {
    const { user, button } = setup();
    await user.click(button);
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('Escape cierra y devuelve el foco al botón', async () => {
    const { user, button } = setup();
    await user.click(button);
    await user.tab(); // foco dentro del menú
    expect(button).not.toHaveFocus();

    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });

  it('elegir un enlace cierra el menú', async () => {
    const { user, button } = setup();
    await user.click(button);
    await user.click(screen.getByRole('link', { name: 'Proyectos' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('funciona sin CTA', async () => {
    const user = userEvent.setup();
    render(<MobileMenu links={props.links} labels={props.labels} />);
    await user.click(screen.getByRole('button'));
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('el botón mide al menos 44×44 (size-11)', () => {
    const { button } = setup();
    expect(button).toHaveClass('size-11');
  });

  it('no tiene violaciones de accesibilidad, ni cerrado ni abierto', async () => {
    const { user, button, container } = setup();
    expect(await axeViolations(container.innerHTML)).toEqual([]);
    await user.click(button);
    expect(await axeViolations(container.innerHTML)).toEqual([]);
  });
});
