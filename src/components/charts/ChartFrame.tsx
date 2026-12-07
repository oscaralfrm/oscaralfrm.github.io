import type { ReactNode } from 'react';

export type LegendItem = { label: string; color: string; shape: 'circle' | 'square' };

export type TableData = {
  caption: string;
  headers: string[];
  rows: (string | number)[][];
};

type Props = {
  title: string;
  /** Una oración con la lectura principal del gráfico: también es su descripción accesible. */
  summary: string;
  source?: { label: string; href?: string };
  legend?: LegendItem[];
  table: TableData;
  /** Texto del botón que despliega la tabla. */
  tableToggle: string;
  children: ReactNode;
};

function Swatch({ color, shape }: Pick<LegendItem, 'color' | 'shape'>) {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className="shrink-0">
      {shape === 'circle' ? (
        <circle cx="6" cy="6" r="5" fill={color} />
      ) : (
        <rect x="1" y="1" width="10" height="10" fill={color} />
      )}
    </svg>
  );
}

/**
 * Marco común de los gráficos: título, lectura principal, leyenda (≥ 2 series), el gráfico,
 * la fuente y una tabla con los mismos datos (alternativa accesible, también sin JS).
 */
export default function ChartFrame({ title, summary, source, legend, table, tableToggle, children }: Props) {
  return (
    <figure className="glass not-prose my-8 rounded-[var(--radius-card)] p-5 md:p-6">
      <figcaption className="flex flex-col gap-1">
        <span className="font-display text-lg font-bold text-bosque">{title}</span>
        <span className="text-[15px] leading-relaxed text-bosque-texto">{summary}</span>
      </figcaption>

      {legend && legend.length > 1 && (
        <ul role="list" className="m-0 mt-4 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm text-bosque-texto">
          {legend.map((item) => (
            <li key={item.label} className="flex items-center gap-2">
              <Swatch color={item.color} shape={item.shape} />
              {item.label}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3">{children}</div>

      {source && (
        <p className="m-0 mt-2 text-xs text-musgo">
          {source.href ? (
            <a href={source.href} className="text-musgo underline underline-offset-2" rel="noopener">
              {source.label}
            </a>
          ) : (
            source.label
          )}
        </p>
      )}

      <details className="mt-3 text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-hoja-700">
          {tableToggle}
        </summary>
        <div className="overflow-x-auto">
          <table className="mt-1 w-full border-collapse text-left">
            <caption className="sr-only">{table.caption}</caption>
            <thead>
              <tr>
                {table.headers.map((h, i) => (
                  <th key={h} scope="col" className={`border-b border-[#CFE3D2] py-2 pr-4 font-semibold text-bosque ${i > 0 ? 'text-right' : ''}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={String(row[0])}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="border-b border-[#E4EFE5] py-2 pr-4 font-normal text-bosque-texto">
                        {cell}
                      </th>
                    ) : (
                      <td key={i} className="border-b border-[#E4EFE5] py-2 pr-4 text-right font-mono tabular-nums text-bosque">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
