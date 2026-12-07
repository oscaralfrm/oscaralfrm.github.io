import { inView as motionInView } from 'motion';
import { animate as motionAnimate } from 'motion/mini';

/**
 * Entrada suave de los bloques marcados con `data-reveal`: fade + subida de 12 px
 * la primera vez que aparecen en pantalla. `data-reveal-delay` (en segundos) escalona
 * elementos vecinos, como las tarjetas de una grilla.
 *
 * Sin JavaScript, o con `prefers-reduced-motion: reduce`, todo se ve desde el principio:
 * solo se ocultan (y después se animan) los bloques que arrancan fuera de la pantalla.
 * Lo que ya está a la vista al cargar no se toca, para no demorar el primer pintado.
 */
export const REVEAL_OFFSET = 12;
export const REVEAL_DURATION = 0.5;

type Deps = {
  inView: (element: Element, onEnter: () => void, options?: { amount?: number }) => () => void;
  animate: (element: Element, keyframes: Record<string, unknown>, options?: Record<string, unknown>) => unknown;
};

type Options = {
  root?: ParentNode;
  reducedMotion?: boolean;
  viewportHeight?: number;
  deps?: Deps;
};

const defaultDeps: Deps = {
  inView: (element, onEnter, options) => motionInView(element, () => onEnter(), options),
  animate: (element, keyframes, options) => motionAnimate(element, keyframes as never, options as never),
};

export function initReveal({
  root = document,
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  viewportHeight = window.innerHeight,
  deps = defaultDeps,
}: Options = {}): () => void {
  if (reducedMotion) return () => {};

  const pending = [...root.querySelectorAll<HTMLElement>('[data-reveal]')].filter(
    (el) => el.getBoundingClientRect().top >= viewportHeight,
  );

  const stops = pending.map((el) => {
    el.style.opacity = '0';
    el.style.transform = `translateY(${REVEAL_OFFSET}px)`;
    const delay = Number(el.dataset.revealDelay ?? 0) || 0;
    let stop = () => {};
    stop = deps.inView(
      el,
      () => {
        stop();
        const controls = deps.animate(
          el,
          { opacity: [0, 1], transform: [`translateY(${REVEAL_OFFSET}px)`, 'translateY(0)'] },
          { duration: REVEAL_DURATION, delay, ease: 'easeOut' },
        ) as { finished?: PromiseLike<unknown> } | undefined;
        // Los estilos de partida se quitan al terminar (o enseguida si la animación no corre),
        // así durante el retraso el bloque sigue oculto y después queda en su estado normal.
        const show = () => {
          el.style.opacity = '';
          el.style.transform = '';
        };
        Promise.resolve(controls?.finished).then(show, show);
      },
      { amount: 0.15 },
    );
    return stop;
  });

  return () => stops.forEach((stop) => stop());
}
