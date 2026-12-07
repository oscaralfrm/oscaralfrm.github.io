import { useEffect, useMemo, useRef } from 'react';
import * as Plot from '@observablehq/plot';
import { chartInk, chartSeries } from '../../design/tokens';
import type { Lang } from '../../i18n/utils';
import { finalizeChartA11y } from './a11y';
import ChartFrame, { type LegendItem } from './ChartFrame';
import { makeFormatter, type ValueFormat } from './format';
import { useChartWidth } from './useChartWidth';

export type DotDatum = { category: string; series: string; value: number };

type Props = {
  title: string;
  summary: string;
  categories: string[];
  /** Hasta 2 series, en orden fijo de color (chartSeries). */
  series: string[];
  data: DotDatum[];
  /** Rango del eje: un dot plot no necesita arrancar en 0. */
  domain: [number, number];
  format: ValueFormat;
  lang: Lang;
  labels: { category: string; tableToggle: string };
  source?: { label: string; href?: string };
};

const SHAPES = ['circle', 'square'] as const;
const ROW = 46;

/**
 * Dot plot (Cleveland): compara 2 métricas en la misma escala para cada categoría.
 * Color + forma por serie (codificación secundaria), leyenda arriba, una línea gris une
 * los valores de cada fila para que se lea la distancia entre ambas métricas.
 */
export default function DotPlot({ title, summary, categories, series, data, domain, format, lang, labels, source }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const width = useChartWidth(container);
  const fmt = useMemo(() => makeFormatter(format, lang), [format, lang]);
  if (series.length > chartSeries.length) {
    throw new Error(`DotPlot admite hasta ${chartSeries.length} series`);
  }
  const colors = series.map((_, i) => chartSeries[i]);

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const narrow = width < 480;
    const extents = categories.map((category) => {
      const values = data.filter((d) => d.category === category).map((d) => d.value);
      return { category, min: Math.min(...values), max: Math.max(...values) };
    });
    const chart = Plot.plot({
      width,
      height: categories.length * ROW + 44,
      marginLeft: narrow ? 104 : 140,
      marginRight: 20,
      marginBottom: 36,
      ariaLabel: `${title}. ${summary}`,
      style: { fontFamily: 'Inter Variable, system-ui, sans-serif', fontSize: '13px', color: chartInk.text, background: 'transparent' },
      // En angosto, 3 ticks fijos (extremos y centro): con más, las etiquetas se pisan.
      x: {
        domain,
        grid: true,
        tickFormat: (v: number) => fmt(v),
        ticks: narrow ? [domain[0], (domain[0] + domain[1]) / 2, domain[1]] : 6,
        label: null,
      },
      y: { domain: categories, tickSize: 0, label: null },
      color: { domain: series, range: colors },
      symbol: { domain: series, range: [...SHAPES] },
      marks: [
        Plot.ruleY(extents, { y: 'category', x1: 'min', x2: 'max', stroke: chartInk.grid, strokeWidth: 3 }),
        Plot.dot(data, {
          x: 'value',
          y: 'category',
          fill: 'series',
          symbol: 'series',
          r: 6,
          stroke: chartInk.ring,
          strokeWidth: 2,
          tip: { format: { x: (v: number) => fmt(v), y: true, fill: true, symbol: false }, fontSize: 13 },
        }),
      ],
    });
    el.replaceChildren(finalizeChartA11y(chart));
    return () => chart.remove();
  }, [width, data, categories, series, domain, title, summary, fmt]);

  const legend: LegendItem[] = series.map((label, i) => ({ label, color: colors[i], shape: SHAPES[i] }));

  return (
    <ChartFrame
      title={title}
      summary={summary}
      source={source}
      legend={legend}
      tableToggle={labels.tableToggle}
      table={{
        caption: title,
        headers: [labels.category, ...series],
        rows: categories.map((category) => [
          category,
          ...series.map((s) => {
            const d = data.find((x) => x.category === category && x.series === s);
            return d ? fmt(d.value) : '—';
          }),
        ]),
      }}
    >
      <div ref={container} data-chart="dot" className="w-full" />
    </ChartFrame>
  );
}
