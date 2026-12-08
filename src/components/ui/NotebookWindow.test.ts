import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import NotebookWindow from './NotebookWindow.astro';

const props = {
  filename: 'analisis.ipynb',
  code: `
import pandas as pd
df = pd.read_csv("datos.csv")
`,
};

describe('<NotebookWindow />', () => {
  it('muestra el nombre de archivo', async () => {
    const { root } = await renderAstro(NotebookWindow, { props });
    expect(root.querySelector('[data-notebook]')).toHaveTextContent('analisis.ipynb');
  });

  it('dibuja 3 puntos decorativos: sol, lima y aqua', async () => {
    const { root } = await renderAstro(NotebookWindow, { props });
    const dots = root.querySelectorAll('span[aria-hidden="true"]');
    expect([...dots].map((d) => d.className.match(/bg-(\w+)/)?.[1])).toEqual(['sol', 'lima', 'aqua']);
  });

  it('resalta el código y recorta líneas vacías de los bordes', async () => {
    const { root } = await renderAstro(NotebookWindow, { props });
    const code = root.querySelector('pre code')!;
    expect(code.textContent).toBe('import pandas as pd\ndf = pd.read_csv("datos.csv")');
    expect(code.querySelectorAll('.tok-keyword')).toHaveLength(2);
    expect(code.querySelector('.tok-string')).toHaveTextContent('"datos.csv"');
  });

  it('no interpreta HTML que venga en el código', async () => {
    const { root } = await renderAstro(NotebookWindow, { props: { ...props, code: 'x = "<img src=x onerror=alert(1)>"' } });
    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('code')).toHaveTextContent('<img src=x onerror=alert(1)>');
  });

  it('renderiza la vista previa del slot solo si existe', async () => {
    const without = await renderAstro(NotebookWindow, { props });
    expect(without.root.querySelector('pre + div')).toBeNull();

    const withSlot = await renderAstro(NotebookWindow, { props, slots: { default: '<p id="preview">Gráfico</p>' } });
    expect(withSlot.root.querySelector('#preview')).toHaveTextContent('Gráfico');
  });

  it('el código se muestra sin ligaduras (!= no se convierte en ≠)', async () => {
    const { root } = await renderAstro(NotebookWindow, { props });
    expect(root.querySelector('pre')).toHaveClass('[font-variant-ligatures:none]');
  });

  it('sin output no muestra bloque de salida', async () => {
    const { root } = await renderAstro(NotebookWindow, { props });
    expect(root.querySelector('[data-output]')).toBeNull();
  });

  it('con output muestra la salida de la celda, con su etiqueta (Salida por defecto)', async () => {
    const { root } = await renderAstro(NotebookWindow, { props: { ...props, output: '\n(182524, 38)\n' } });
    const out = root.querySelector('[data-output]')!;
    expect(out).toHaveTextContent('Salida');
    expect(out.querySelector('pre')!.textContent).toBe('(182524, 38)');

    const en = await renderAstro(NotebookWindow, { props: { ...props, output: 'ok', outputLabel: 'Output' } });
    expect(en.root.querySelector('[data-output]')).toHaveTextContent('Output');
  });

  it('la salida tampoco interpreta HTML', async () => {
    const { root } = await renderAstro(NotebookWindow, { props: { ...props, output: '<img src=x>' } });
    expect(root.querySelector('img')).toBeNull();
  });

  it('no tiene violaciones de accesibilidad (con y sin salida)', async () => {
    expect(await axeViolations((await renderAstro(NotebookWindow, { props })).html)).toEqual([]);
    const withOutput = await renderAstro(NotebookWindow, { props: { ...props, output: '(182524, 38)' } });
    expect(await axeViolations(withOutput.html)).toEqual([]);
  });
});
