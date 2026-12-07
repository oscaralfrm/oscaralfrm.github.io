import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { badgeTones, chartInk, chartSeries, colors, contrastRatio, luminance, surfaces } from './tokens';

const AA_TEXT = 4.5;
const AA_LARGE = 3;

describe('contrastRatio', () => {
  it('da 21:1 entre negro y blanco, y 1:1 entre colores iguales', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#3FA34D', '#3FA34D')).toBe(1);
  });

  it('es simétrico', () => {
    expect(contrastRatio(colors.bosque, colors.crema)).toBe(contrastRatio(colors.crema, colors.bosque));
  });

  it('rechaza colores mal formados', () => {
    expect(() => luminance('verde')).toThrow(/inválido/);
  });
});

describe('regla de contraste del sistema de diseño (§4.1)', () => {
  const textTokens = ['bosque', 'bosque-texto', 'musgo', 'hoja-700', 'code-keyword'] as const;

  for (const token of textTokens) {
    for (const [surfaceName, surface] of Object.entries(surfaces)) {
      it(`${token} sobre ${surfaceName} cumple AA para texto chico`, () => {
        expect(contrastRatio(colors[token], surface)).toBeGreaterThanOrEqual(AA_TEXT);
      });
    }
  }

  it('el texto blanco sobre el centro del botón gloss cumple AA', () => {
    expect(contrastRatio('#FFFFFF', colors['gloss-mid'])).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('hoja-600 solo alcanza para texto grande (acento del H1)', () => {
    const ratio = contrastRatio(colors['hoja-600'], surfaces.cieloClaro);
    expect(ratio).toBeGreaterThanOrEqual(AA_LARGE);
  });

  it('hoja (#3FA34D) NO sirve para texto chico sobre crema: por eso es solo relleno', () => {
    expect(contrastRatio(colors.hoja, colors.crema)).toBeLessThan(AA_TEXT);
  });

  for (const [tone, { bg, fg }] of Object.entries(badgeTones)) {
    it(`badge ${tone} cumple AA`, () => {
      expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_TEXT);
    });
  }
});

describe('global.css está sincronizado con tokens.ts', () => {
  const css = readFileSync(new URL('../styles/global.css', import.meta.url), 'utf8');

  for (const [name, hex] of Object.entries(colors)) {
    it(`--color-${name} = ${hex}`, () => {
      const match = new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
      expect(match?.[1]?.toUpperCase()).toBe(hex.toUpperCase());
    });
  }
});

describe('colores de gráficos', () => {
  it('cada serie se distingue del fondo claro (≥ 3:1, marcas no textuales)', () => {
    for (const c of chartSeries) expect(contrastRatio(c, surfaces.blanco)).toBeGreaterThanOrEqual(3);
  });

  it('la tinta de texto de los gráficos cumple AA', () => {
    expect(contrastRatio(chartInk.text, surfaces.blanco)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(chartInk.axis, surfaces.blanco)).toBeGreaterThanOrEqual(4.5);
  });
});
