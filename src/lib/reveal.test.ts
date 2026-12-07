// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { initReveal, REVEAL_DURATION, REVEAL_OFFSET } from './reveal';

const VIEWPORT = 800;

/** Arma bloques con data-reveal y fija dónde arranca cada uno (jsdom no calcula layout). */
function setup(blocks: { top: number; delay?: string }[]) {
  document.body.innerHTML = blocks
    .map((b, i) => `<div data-reveal id="b${i}"${b.delay ? ` data-reveal-delay="${b.delay}"` : ''}></div>`)
    .join('');
  const els = blocks.map((b, i) => {
    const el = document.getElementById(`b${i}`)!;
    el.getBoundingClientRect = () => ({ top: b.top }) as DOMRect;
    return el;
  });
  return els;
}

/** Dobles de inView/animate: guardan los callbacks para dispararlos a mano. */
function fakeDeps() {
  const entries = new Map<Element, () => void>();
  const stops: Element[] = [];
  let finish: () => void = () => {};
  const finished = new Promise<void>((resolve) => (finish = resolve));
  const deps = {
    inView: vi.fn((el: Element, onEnter: () => void) => {
      entries.set(el, onEnter);
      return () => stops.push(el);
    }),
    animate: vi.fn(() => ({ finished })),
  };
  return { deps, enter: (el: Element) => entries.get(el)!(), stops, finish };
}

describe('initReveal', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('lo que ya está a la vista al cargar no se oculta ni se anima', () => {
    const [visible] = setup([{ top: 100 }]);
    const { deps } = fakeDeps();
    initReveal({ viewportHeight: VIEWPORT, reducedMotion: false, deps });
    expect(visible.style.opacity).toBe('');
    expect(deps.inView).not.toHaveBeenCalled();
  });

  it('lo que está más abajo arranca oculto, 12 px más abajo', () => {
    const [, below] = setup([{ top: 100 }, { top: 1200 }]);
    const { deps } = fakeDeps();
    initReveal({ viewportHeight: VIEWPORT, reducedMotion: false, deps });
    expect(below.style.opacity).toBe('0');
    expect(below.style.transform).toBe(`translateY(${REVEAL_OFFSET}px)`);
    expect(deps.inView).toHaveBeenCalledTimes(1);
  });

  it('al entrar en pantalla se anima una sola vez, con su retraso, y después queda visible', async () => {
    const [el] = setup([{ top: 1200, delay: '0.16' }]);
    const { deps, enter, stops, finish } = fakeDeps();
    initReveal({ viewportHeight: VIEWPORT, reducedMotion: false, deps });

    enter(el);
    expect(stops).toEqual([el]); // deja de observarlo: no se repite al volver a scrollear
    expect(deps.animate).toHaveBeenCalledWith(
      el,
      { opacity: [0, 1], transform: [`translateY(${REVEAL_OFFSET}px)`, 'translateY(0)'] },
      { duration: REVEAL_DURATION, delay: 0.16, ease: 'easeOut' },
    );
    // Durante la animación (y su retraso) sigue oculto…
    expect(el.style.opacity).toBe('0');
    // …y al terminar vuelve a su estilo normal.
    finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(el.style.opacity).toBe('');
    expect(el.style.transform).toBe('');
  });

  it('si la animación no devuelve controles, el bloque igual queda visible', async () => {
    const [el] = setup([{ top: 1200 }]);
    const { deps, enter } = fakeDeps();
    deps.animate.mockReturnValue(undefined as never);
    initReveal({ viewportHeight: VIEWPORT, reducedMotion: false, deps });
    enter(el);
    await Promise.resolve();
    await Promise.resolve();
    expect(el.style.opacity).toBe('');
  });

  it('con prefers-reduced-motion no oculta ni anima nada', () => {
    const [el] = setup([{ top: 1200 }]);
    const { deps } = fakeDeps();
    initReveal({ viewportHeight: VIEWPORT, reducedMotion: true, deps });
    expect(el.style.opacity).toBe('');
    expect(deps.inView).not.toHaveBeenCalled();
  });

  it('la función que devuelve deja de observar todos los bloques', () => {
    const els = setup([{ top: 1200 }, { top: 1600 }]);
    const { deps, stops } = fakeDeps();
    const cleanup = initReveal({ viewportHeight: VIEWPORT, reducedMotion: false, deps });
    cleanup();
    expect(stops).toEqual(els);
  });
});
