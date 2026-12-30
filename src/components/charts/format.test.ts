import { describe, expect, it } from 'vitest';
import { makeFormatter } from './format';

// Intl puede usar espacios especiales (U+00A0 / U+202F) antes del "%": se normalizan para comparar.
// y según la versión de ICU, es-AR pone o no un espacio antes del '%'.
const norm = (s: string) => s.replace(/[  ]/g, ' ').replace(/(\d)%/g, '$1 %');

describe('makeFormatter', () => {
  it('porcentajes con 1 decimal, coma en español', () => {
    expect(norm(makeFormatter('percent', 'es')(0.6792))).toBe('67,9 %');
  });

  it('porcentajes con 1 decimal, punto en inglés', () => {
    expect(makeFormatter('percent', 'en')(0.6792)).toBe('67.9%');
  });

  it('decimales con 3 cifras', () => {
    expect(makeFormatter('decimal', 'es')(0.939)).toBe('0,939');
    expect(makeFormatter('decimal', 'en')(0.92)).toBe('0.920');
  });

  it('un decimal (p. ej. milímetros de lluvia)', () => {
    expect(makeFormatter('decimal1', 'es')(0.5)).toBe('0,5');
    expect(makeFormatter('decimal1', 'en')(15)).toBe('15.0');
  });

  it('enteros con separador de miles según idioma', () => {
    expect(makeFormatter('integer', 'es')(23957)).toBe('23.957');
    expect(makeFormatter('integer', 'en')(23957)).toBe('23,957');
    expect(makeFormatter('integer', 'es')(15438.4)).toBe('15.438');
  });
});
