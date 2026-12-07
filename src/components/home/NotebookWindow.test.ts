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

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await renderAstro(NotebookWindow, { props });
    expect(await axeViolations(html)).toEqual([]);
  });
});
