import type { Lang } from '../../i18n/utils';

export type ValueFormat = 'percent' | 'decimal';

const locales: Record<Lang, string> = { es: 'es-AR', en: 'en-US' };

/**
 * Formateador de valores según idioma: en español "67,9 %" y "0,939"; en inglés "67.9%" y "0.939".
 * Los porcentajes se reciben como fracción (0–1).
 */
export function makeFormatter(format: ValueFormat, lang: Lang) {
  const nf =
    format === 'percent'
      ? new Intl.NumberFormat(locales[lang], { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })
      : new Intl.NumberFormat(locales[lang], { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  return (value: number) => nf.format(value);
}
