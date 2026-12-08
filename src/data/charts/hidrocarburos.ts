import type { Lang } from '../../i18n/utils';

/**
 * Datos de los gráficos del proyecto "Petróleo y gas en Argentina".
 * Copiados de las salidas del notebook del repo (no recalculados):
 * https://github.com/oscaralfrm/argentina-gas-y-petroleo-ml/blob/main/notebooks/analisis_hidrocarburos_argentina.ipynb
 */
export const source = {
  repo: 'https://github.com/oscaralfrm/argentina-gas-y-petroleo-ml',
  notebook: 'https://www.kaggle.com/code/oscaralfrm/proyecto-cdd-g6-argentina-gas-y-petroleo',
} as const;

/**
 * Entrega 2, Sección 6 (Gráfico 6) y Sección 2.1: registros del dataset crudo (ene–ago 2026)
 * según si el pozo declaró producción de petróleo, gas o agua en el mes.
 */
export const rawAudit = { total: 619_576, active: 182_524 } as const;

/**
 * Entrega 2, Sección 2.2: registros con producción y petróleo total (m³) por mes, antes de recortar agosto.
 * Agosto llegó incompleto (declaraciones juradas sin consolidar) y se excluyó del estudio.
 */
export const monthly = [
  { month: 1, records: 23_957, oilM3: 4_360_370 },
  { month: 2, records: 23_755, oilM3: 3_899_066 },
  { month: 3, records: 24_011, oilM3: 4_334_974 },
  { month: 4, records: 23_937, oilM3: 4_270_949 },
  { month: 5, records: 24_102, oilM3: 4_455_371 },
  { month: 6, records: 23_705, oilM3: 4_342_558 },
  { month: 7, records: 23_619, oilM3: 4_512_562 },
  { month: 8, records: 15_438, oilM3: 3_548_920 },
] as const;

/** Registros que quedan después de recortar agosto (dataset activo). */
export const activeRecords = 167_086;

const monthNames: Record<Lang, string[]> = {
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'],
};

const auditNames: Record<Lang, { active: string; inactive: string }> = {
  es: { active: 'Con producción', inactive: 'Sin producción' },
  en: { active: 'Producing', inactive: 'Not producing' },
};

/** Datos listos para <BarChart format="percent" />: peso de los registros con y sin producción. */
export function rawAuditChart(lang: Lang) {
  const inactive = rawAudit.total - rawAudit.active;
  return [
    { label: auditNames[lang].inactive, value: inactive / rawAudit.total },
    { label: auditNames[lang].active, value: rawAudit.active / rawAudit.total },
  ];
}

/** Datos listos para <BarChart format="integer" />: registros con producción por mes. */
export function monthlyRecordsChart(lang: Lang) {
  return monthly.map((m) => ({ label: monthNames[lang][m.month - 1], value: m.records }));
}

/** Universo de estudio (Sección 8): registros pozo-mes, train feb–may + test jun–jul. */
export const universe = { total: 128_785, train: 86_618, test: 42_167 } as const;

/** Sección 9.2: perfiles de rendimiento (K-Means, k = 4) y su peso en el universo de estudio. */
export const profiles = [
  { key: 'C2', records: 87_465, share: 0.6792 },
  { key: 'C0', records: 22_211, share: 0.1725 },
  { key: 'C3', records: 10_342, share: 0.0803 },
  { key: 'C1', records: 8_767, share: 0.0681 },
] as const;

export type ProfileKey = (typeof profiles)[number]['key'];

const profileNames: Record<Lang, Record<ProfileKey, string>> = {
  es: {
    C0: 'C0 · Convencional, bajo water cut',
    C1: 'C1 · Alto GOR (predomina el gas)',
    C2: 'C2 · Convencional maduro',
    C3: 'C3 · No convencional, alta prod.',
  },
  en: {
    C0: 'C0 · Conventional, low water cut',
    C1: 'C1 · High GOR (gas-dominant)',
    C2: 'C2 · Mature conventional',
    C3: 'C3 · Unconventional, high output',
  },
};

/** Sección 12.3: métricas en test (jun–jul) del Random Forest con rezagos, por técnica de balanceo. */
export const techniques = [
  { key: 'none', f1Macro: 0.939, recallC1: 0.92, accuracy: 0.958 },
  { key: 'undersampling', f1Macro: 0.905, recallC1: 0.957, accuracy: 0.927 },
  { key: 'smote', f1Macro: 0.934, recallC1: 0.944, accuracy: 0.953 },
  { key: 'weights', f1Macro: 0.927, recallC1: 0.95, accuracy: 0.948 },
] as const;

export type TechniqueKey = (typeof techniques)[number]['key'];

const techniqueNames: Record<Lang, Record<TechniqueKey, string>> = {
  es: { none: 'Sin balanceo', undersampling: 'Submuestreo', smote: 'SMOTE', weights: 'Ajuste de pesos' },
  en: { none: 'No balancing', undersampling: 'Undersampling', smote: 'SMOTE', weights: 'Class weights' },
};

const metricNames: Record<Lang, { f1Macro: string; recallC1: string }> = {
  es: { f1Macro: 'F1 macro', recallC1: 'Recall de C1 (Alto GOR)' },
  en: { f1Macro: 'Macro F1', recallC1: 'C1 recall (high GOR)' },
};

/** Datos listos para <BarChart />. */
export function profilesChart(lang: Lang) {
  return profiles.map((p) => ({ label: profileNames[lang][p.key], value: p.share }));
}

/** Datos listos para <DotPlot />: una fila por técnica y métrica. */
export function techniquesChart(lang: Lang) {
  const metrics = metricNames[lang];
  return {
    categories: techniques.map((t) => techniqueNames[lang][t.key]),
    series: [metrics.f1Macro, metrics.recallC1],
    data: techniques.flatMap((t) => [
      { category: techniqueNames[lang][t.key], series: metrics.f1Macro, value: t.f1Macro },
      { category: techniqueNames[lang][t.key], series: metrics.recallC1, value: t.recallC1 },
    ]),
  };
}
