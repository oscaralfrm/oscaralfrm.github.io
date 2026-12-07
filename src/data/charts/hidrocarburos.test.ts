import { describe, expect, it } from 'vitest';
import { profiles, profilesChart, techniques, techniquesChart, universe } from './hidrocarburos';

// Consistencia interna de los números copiados del notebook: si alguno se tipea mal, falla.
describe('datos de hidrocarburos', () => {
  it('train + test = universo de estudio', () => {
    expect(universe.train + universe.test).toBe(universe.total);
  });

  it('los perfiles suman el universo de estudio', () => {
    expect(profiles.reduce((s, p) => s + p.records, 0)).toBe(universe.total);
  });

  it('cada porcentaje coincide con registros / total (±0,01 %)', () => {
    for (const p of profiles) expect(p.share).toBeCloseTo(p.records / universe.total, 4);
  });

  it('los perfiles están ordenados de mayor a menor (lectura del gráfico de barras)', () => {
    const shares = profiles.map((p) => p.share);
    expect(shares).toEqual([...shares].sort((a, b) => b - a));
  });

  it('el modelo principal (sin balanceo) es el de mayor F1 macro, como dice el README', () => {
    const best = [...techniques].sort((a, b) => b.f1Macro - a.f1Macro)[0];
    expect(best.key).toBe('none');
    expect(best.f1Macro).toBe(0.939);
  });

  it('el submuestreo da el mejor recall de C1 (≈ 0,957), como dice el README', () => {
    const best = [...techniques].sort((a, b) => b.recallC1 - a.recallC1)[0];
    expect(best).toMatchObject({ key: 'undersampling', recallC1: 0.957 });
  });

  it('todas las métricas están entre 0 y 1', () => {
    for (const t of techniques) for (const v of [t.f1Macro, t.recallC1, t.accuracy]) expect(v).toBeGreaterThan(0), expect(v).toBeLessThanOrEqual(1);
  });
});

describe('adaptadores para los gráficos', () => {
  it.each(['es', 'en'] as const)('profilesChart(%s) etiqueta los 4 perfiles', (lang) => {
    const data = profilesChart(lang);
    expect(data).toHaveLength(4);
    expect(data.every((d) => /^C\d · /.test(d.label))).toBe(true);
  });

  it('techniquesChart arma 2 series × 4 técnicas, traducidas', () => {
    const es = techniquesChart('es');
    expect(es.categories).toEqual(['Sin balanceo', 'Submuestreo', 'SMOTE', 'Ajuste de pesos']);
    expect(es.data).toHaveLength(8);
    expect(techniquesChart('en').series).toEqual(['Macro F1', 'C1 recall (high GOR)']);
  });
});
