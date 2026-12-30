import type { Lang } from '../../i18n/utils';

/**
 * Datos del proyecto "Alerta de lluvia para Córdoba", copiados del README del repo:
 * https://github.com/oscaralfrm/automatizacion-detector-lluvias
 */
export const source = {
  repo: 'https://github.com/oscaralfrm/automatizacion-detector-lluvias',
  bot: 'https://t.me/lluviacordobabot',
} as const;

/** Cómo consulta Open-Meteo el flujo (nodo "Consultar Open-Meteo"). */
export const query = { pastHours: 24, forecastHours: 8, minute: 5, retries: 3 } as const;

/** Lecturas que guarda cada corrida: las últimas 24 horas más las próximas 8. */
export const readingsPerRun = query.pastHours + query.forecastHours;

/** Regla de aviso (docs/evaluar_lluvia.sql): lluvia prevista en las próximas 6 h contra el umbral. */
export const rule = { windowHours: 6, thresholdMm: 15, cooldownHours: 6 } as const;

/** "Caso real: la tormenta del 29/12/2026": lo que sumaba el pronóstico a las 20:22. */
export const storm = { date: '2026-12-29', checkedAt: '20:22', forecastMm: 0.5 } as const;

const stormNames: Record<Lang, { forecast: string; threshold: string }> = {
  es: { forecast: 'Lluvia prevista', threshold: 'Umbral de aviso' },
  en: { forecast: 'Forecast rain', threshold: 'Alert threshold' },
};

/** Datos listos para <BarChart format="decimal1" />: pronóstico de la noche de la tormenta vs. umbral (mm en 6 h). */
export function stormChart(lang: Lang) {
  return [
    { label: stormNames[lang].threshold, value: rule.thresholdMm },
    { label: stormNames[lang].forecast, value: storm.forecastMm },
  ];
}
