import { useEffect, useState, type RefObject } from 'react';

/**
 * Ancho disponible del contenedor del gráfico, actualizado al redimensionar.
 * Sin layout (SSR, jsdom) usa `fallback`.
 */
export function useChartWidth(ref: RefObject<HTMLElement | null>, fallback = 640) {
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.clientWidth) || fallback);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, fallback]);

  return width;
}
