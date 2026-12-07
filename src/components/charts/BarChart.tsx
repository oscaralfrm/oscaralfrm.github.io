import { useEffect, useMemo, useRef } from 'react';
import * as Plot from '@observablehq/plot';
import { chartInk, chartSeries } from '../../design/tokens';
import type { Lang } from '../../i18n/utils';
import { finalizeChartA11y } from './a11y';
import ChartFrame from './ChartFrame';
import { makeFormatter, type ValueFormat } from './format';
import { useChartWidth } from './useChartWidth';

export type BarDatum = { label: string; value: number };

type Props = {
  title: string;
  summary: string;
  data: BarDatum[];
  format: ValueFormat;
  lang: Lang;
  labels: { category: string; value: string; tableToggle: string };
  source?: { label: string; href?: string };
};

const BAR_ROW = 44;
const NARROW_ROW = 60;

/**
 * Barras horizontales de una sola serie (magnitud por categoría), con Observable Plot.
 * Una serie → un color, sin leyenda; cada barra lleva su valor como etiqueta directa
 * y un tooltip al pasar el mouse. El orden de las categorías es el de `data`.
 */
export default function BarChart({ title, summary, data, format, lang, labels, source }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const width = useChartWidth(container);
  const fmt = useMemo(() => makeFormatter(format, lang), [format, lang]);

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const narrow = width < 480;
    // En angosto cada fila es más alta y la barra más fina, para que la etiqueta entre arriba.
    const row = narrow ? NARROW_ROW : BAR_ROW;
    const chart = Plot.plot({
      width,
      height: data.length * row + (narrow ? 28 : 16),
      marginLeft: narrow ? 8 : 230,
      marginRight: 64,
      marginTop: narrow ? 28 : 8,
      marginBottom: 8,
      ariaLabel: `${title}. ${summary}`,
      style: { fontFamily: 'Inter Variable, system-ui, sans-serif', fontSize: '13px', color: chartInk.text, background: 'transparent' },
      x: { domain: [0, Math.max(...data.map((d) => d.value)) * 1.05], axis: null, label: labels.value },
      y: { domain: data.map((d) => d.label), axis: narrow ? null : 'left', tickSize: 0, label: null, padding: narrow ? 0.55 : 0.3 },
      marks: [
        Plot.barX(data, {
          x: 'value',
          y: 'label',
          fill: chartSeries[0],
          rx2: 4,
          tip: { format: { x: (v: number) => fmt(v), y: true }, fontSize: 13 },
        }),
        // En pantallas angostas la etiqueta de la categoría va arriba de cada barra.
        ...(narrow
          ? [Plot.text(data, { x: 0, y: 'label', text: 'label', textAnchor: 'start', dx: 4, dy: -24, fill: chartInk.text })]
          : []),
        Plot.text(data, {
          x: 'value',
          y: 'label',
          text: (d: BarDatum) => fmt(d.value),
          textAnchor: 'start',
          dx: 6,
          fill: chartInk.text,
          fontWeight: 600,
        }),
        Plot.ruleX([0], { stroke: chartInk.baseline }),
      ],
    });
    el.replaceChildren(finalizeChartA11y(chart));
    return () => chart.remove();
  }, [width, data, title, summary, fmt, labels.value]);

  return (
    <ChartFrame
      title={title}
      summary={summary}
      source={source}
      tableToggle={labels.tableToggle}
      table={{
        caption: title,
        headers: [labels.category, labels.value],
        rows: data.map((d) => [d.label, fmt(d.value)]),
      }}
    >
      <div ref={container} data-chart="bar" className="w-full" />
    </ChartFrame>
  );
}
