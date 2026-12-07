import { useEffect, useId, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

export type NavLink = { href: string; label: string };

type Props = {
  links: NavLink[];
  cta?: NavLink;
  labels: { open: string; close: string; nav: string };
};

/**
 * Menú desplegable para mobile. Se hidrata con `client:media="(max-width: 767px)"`.
 * - Botón de 44×44 con `aria-expanded` / `aria-controls`.
 * - Escape cierra y devuelve el foco al botón.
 * - Elegir un enlace cierra el menú.
 */
export default function MobileMenu({ links, cta, labels }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((v) => !v)}
        className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-[#CFE3D2] bg-white text-bosque"
      >
        {open ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
      </button>

      <nav
        id={panelId}
        aria-label={labels.nav}
        hidden={!open}
        // Casi opaco: con el vidrio normal (55%) el hero se lee a través del menú
        className="glass absolute inset-x-3 top-[calc(100%+8px)] rounded-[20px] bg-white/95! p-3"
      >
        <ul className="m-0 flex list-none flex-col p-0">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={close}
                className="flex min-h-11 items-center rounded-xl px-4 text-base font-medium no-underline hover:bg-white/70"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        {cta && (
          <a
            href={cta.href}
            onClick={close}
            className="gloss mt-2 flex min-h-12 items-center justify-center rounded-full font-semibold text-white! no-underline"
          >
            {cta.label}
          </a>
        )}
      </nav>
    </div>
  );
}
