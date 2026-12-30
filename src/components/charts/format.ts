import type { Lang } from '../../i18n/utils';

export type ValueFormat = 'percent' | 'decimal' | 'decimal1' | 'integer';

const locales: Record<Lang, string> = { es: 'es-AR', en: 'en-US' };

/**
 * Formateador de valores según idioma: en español "67,9 %", "0,939" y "23.957"; en inglés "67.9%", "0.939" y "23,957".
 * Los porcentajes se reciben como fracción (0–1).
 */
export function makeFormatter(format: ValueFormat, lang: Lang) {
  const options: Record<ValueFormat, Intl.NumberFormatOptions> = {
    percent: { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 },
    decimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 },
    decimal1: { minimumFractionDigits: 1, maximumFractionDigits: 1 },
    integer: { maximumFractionDigits: 0, useGrouping: true },
  };
  const nf = new Intl.NumberFormat(locales[lang], options[format]);
  return (value: number) => nf.format(value);
}
