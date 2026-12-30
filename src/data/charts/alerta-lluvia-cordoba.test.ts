import { describe, expect, it } from 'vitest';
import { evaluateRain, readingsTable, validation } from '../code/alerta-lluvia-cordoba';
import { query, readingsPerRun, rule, storm, stormChart } from './alerta-lluvia-cordoba';

// Los números del caso tienen que coincidir con el código del repo que se muestra en la página.
describe('datos de la alerta de lluvia', () => {
  it('cada corrida guarda 32 lecturas (24 h pasadas + 8 h de pronóstico)', () => {
    expect(readingsPerRun).toBe(32);
  });

  it('el umbral y las ventanas son los de la consulta SQL que decide el aviso', () => {
    expect(evaluateRain.code).toContain(`${rule.thresholdMm}.0::numeric AS umbral_mm`);
    expect(evaluateRain.code).toContain(`now() + interval '${rule.windowHours} hours'`);
    expect(evaluateRain.code).toContain(`now() - interval '${rule.cooldownHours} hours'`);
  });

  it('la noche de la tormenta el pronóstico quedó muy por debajo del umbral', () => {
    expect(storm.forecastMm).toBe(0.5);
    expect(storm.forecastMm / rule.thresholdMm).toBeLessThan(0.05);
  });

  it('la consulta a Open-Meteo corre en el minuto 5 y reintenta hasta 3 veces', () => {
    expect(query).toMatchObject({ minute: 5, retries: 3 });
  });

  it.each(['es', 'en'] as const)('stormChart(%s): umbral primero, después el pronóstico', (lang) => {
    const data = stormChart(lang);
    expect(data.map((d) => d.value)).toEqual([15, 0.5]);
    expect(data[0].label).toBe(lang === 'es' ? 'Umbral de aviso' : 'Alert threshold');
  });
});

describe('fragmentos de código del repo', () => {
  it('la tabla de lecturas impide duplicados con la clave (ciudad, hora)', () => {
    expect(readingsTable.lang).toBe('sql');
    expect(readingsTable.code).toContain('PRIMARY KEY (ciudad, hora)');
  });

  it('el validador tiene rangos para las 4 variables y corta la carga si hay errores', () => {
    expect(validation.lang).toBe('javascript');
    for (const v of ['precipitation', 'temperature_2m', 'relative_humidity_2m', 'wind_gusts_10m']) {
      expect(validation.code).toContain(v);
    }
    expect(validation.code).toContain('throw new Error');
  });

  it('cada fragmento indica de qué archivo del repo sale', () => {
    expect([readingsTable, validation, evaluateRain].map((f) => f.file)).toEqual([
      'sql/001_esquema.sql',
      'docs/validar_datos.js',
      'docs/evaluar_lluvia.sql',
    ]);
  });
});
