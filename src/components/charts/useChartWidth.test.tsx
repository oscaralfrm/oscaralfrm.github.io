// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { act, useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../tests/helpers/render-astro';
import { useChartWidth } from './useChartWidth';

function Probe({ fallback }: { fallback?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useChartWidth(ref, fallback);
  return <div ref={ref}>{width}</div>;
}

describe('useChartWidth', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('sin layout (jsdom) usa el ancho de respaldo', () => {
    render(<Probe />);
    expect(screen.getByText('640')).toBeInTheDocument();
  });

  it('acepta otro ancho de respaldo', () => {
    render(<Probe fallback={480} />);
    expect(screen.getByText('480')).toBeInTheDocument();
  });

  it('mide el ancho real del contenedor', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(360);
    render(<Probe />);
    expect(screen.getByText('360')).toBeInTheDocument();
  });

  it('se actualiza cuando el contenedor cambia de tamaño y deja de observar al desmontarse', () => {
    let notify = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          notify = cb;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(800);
    const { unmount } = render(<Probe />);
    expect(screen.getByText('800')).toBeInTheDocument();

    width.mockReturnValue(390);
    act(() => notify());
    expect(screen.getByText('390')).toBeInTheDocument();

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Probe />);
    expect(await axeViolations(container.innerHTML)).toEqual([]);
  });
});
