import { describe, expect, it } from 'vitest';
import {
  activeRecords,
  monthly,
  monthlyRecordsChart,
  profiles,
  profilesChart,
  rawAudit,
  rawAuditChart,
  techniques,
  techniquesChart,
  universe,
} from './hidrocarburos';

// Consistencia interna de los números copiados del notebook: si alguno se tipea mal, falla.
describe('datos de hidrocarburos', () => {
  it('los registros con producción por mes suman los del filtro físico (182.524)', () => {
    expect(monthly.reduce((s, m) => s + m.records, 0)).toBe(rawAudit.active);
  });

  it('enero a julio suman el dataset activo (167.086): agosto es lo que se recorta', () => {
    const janJul = monthly.filter((m) => m.month <= 7).reduce((s, m) => s + m.records, 0);
    expect(janJul).toBe(activeRecords);
  });

  it('agosto tiene un tercio menos de registros que el promedio de enero a julio', () => {
    const avg = activeRecords / 7;
    const aug = monthly.find((m) => m.month === 8)!.records;
    expect(aug / avg).toBeGreaterThan(0.6);
    expect(aug / avg).toBeLessThan(0.7);
  });

  it('de enero a julio el petróleo se mantiene entre 3,9 y 4,6 millones de m³ por mes', () => {
    for (const m of monthly.filter((m) => m.month <= 7)) {
      expect(m.oilM3).toBeGreaterThan(3_890_000);
      expect(m.oilM3).toBeLessThan(4_600_000);
    }
  });

  it('casi 7 de cada 10 registros del crudo no tenían producción (70,5 %)', () => {
    const [inactive, active] = rawAuditChart('es');
    expect(inactive.value).toBeCloseTo(0.7054, 3);
    expect(inactive.value + active.value).toBeCloseTo(1, 10);
  });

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
  it.each(['es', 'en'] as const)('monthlyRecordsChart(%s) tiene los 8 meses, en orden', (lang) => {
    const data = monthlyRecordsChart(lang);
    expect(data).toHaveLength(8);
    expect(data[0].label).toBe(lang === 'es' ? 'Enero' : 'January');
    expect(data[7]).toEqual({ label: lang === 'es' ? 'Agosto' : 'August', value: 15_438 });
  });

  it('rawAuditChart traduce las dos categorías', () => {
    expect(rawAuditChart('es')[0].label).toMatch(/^Sin producción/);
    expect(rawAuditChart('en')[1].label).toMatch(/^Producing/);
  });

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
