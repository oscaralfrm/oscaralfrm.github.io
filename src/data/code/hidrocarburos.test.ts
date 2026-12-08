import { describe, expect, it } from 'vitest';
import { activeRecords, rawAudit } from '../charts/hidrocarburos';
import { dropAugust, dropObservations, physicalFilter, tefNormalization } from './hidrocarburos';

// Las salidas de las celdas tienen que coincidir con los números que usa el resto del caso.
describe('celdas del notebook de hidrocarburos', () => {
  it('el filtro físico deja los registros con producción (182.524) y las 38 columnas', () => {
    expect(physicalFilter.code).toContain("(datos_tp['prod_pet'] > 0) |");
    expect(physicalFilter.output).toBe(`Dimensiones tras filtrado físico: (${rawAudit.active}, 38)`);
  });

  it('recortar agosto deja el dataset activo (167.086)', () => {
    expect(dropAugust.code).toContain("['mes'] != 8");
    expect(dropAugust.output).toContain(`(${activeRecords}, 38)`);
  });

  it('el TEF se pasa de horas a días y se limita a 31', () => {
    expect(tefNormalization.code).toContain('x / 24.0 if x > 31 else x');
    expect(tefNormalization.code).toContain('clip(upper=MAX_TEF_DIAS)');
    expect(tefNormalization.output).toContain('743.99');
    expect(tefNormalization.output).toContain('31.00 días');
  });

  it('sin observaciones quedan 21 columnas y las mismas filas', () => {
    expect(dropObservations.code).toContain("drop(columns=['observaciones']");
    expect(dropObservations.output).toBe(`Dimensiones resultantes: ${activeRecords} filas x 21 columnas`);
  });

  it('cada celda indica su sección del notebook', () => {
    expect([physicalFilter, dropAugust, tefNormalization, dropObservations].map((c) => c.section)).toEqual([
      '2.1',
      '2.2',
      '4.2',
      '4.3',
    ]);
  });
});
