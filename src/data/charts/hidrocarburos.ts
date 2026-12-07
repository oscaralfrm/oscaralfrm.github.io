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
