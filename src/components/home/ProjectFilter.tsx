import { useEffect, useState } from 'react';

export type FilterOption = { value: string; label: string };

type Props = {
  options: FilterOption[];
  /** id del contenedor cuyos hijos llevan `data-area`. */
  targetId: string;
  labels: {
    group: string;
    all: string;
    /** Mensaje para 1 resultado. */
    countOne: string;
    /** Mensaje para n resultados; `{n}` se reemplaza por la cantidad. */
    countMany: string;
  };
};

export const ALL = 'all';

export function formatCount(n: number, labels: Pick<Props['labels'], 'countOne' | 'countMany'>) {
  return n === 1 ? labels.countOne : labels.countMany.replace('{n}', String(n));
}

/**
 * Filtro de proyectos por área. Las tarjetas son HTML estático (Astro): el filtro solo
 * les pone o quita `hidden`. Sin JS se ven todas, que es un buen estado por defecto.
 * - Botones con `aria-pressed`; el activo usa `gloss`.
 * - Una región `aria-live` anuncia cuántos proyectos quedan, solo después de que el usuario filtra.
 */
export default function ProjectFilter({ options, targetId, labels }: Props) {
  const [active, setActive] = useState(ALL);
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const items = document.getElementById(targetId)?.querySelectorAll<HTMLElement>('[data-area]') ?? [];
    let visible = 0;
    items.forEach((item) => {
      const show = active === ALL || item.dataset.area === active;
      item.hidden = !show;
      if (show) visible++;
    });
    if (touched) setMessage(formatCount(visible, labels));
  }, [active, targetId, touched, labels]);

  const select = (value: string) => {
    setTouched(true);
    setActive(value);
  };

  const all: FilterOption = { value: ALL, label: labels.all };

  return (
    <div>
      <div role="group" aria-label={labels.group} className="flex flex-wrap gap-2">
        {[all, ...options].map((option) => {
          const pressed = option.value === active;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={pressed}
              onClick={() => select(option.value)}
              className={[
                'min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors',
                pressed ? 'gloss border-0' : 'border border-[#CFE3D2] bg-white text-bosque hover:border-hoja',
              ].join(' ')}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  );
}
