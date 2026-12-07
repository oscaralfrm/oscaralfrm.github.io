/**
 * Tokens de diseño: fuente de verdad en TypeScript.
 * `src/styles/global.css` los repite dentro de `@theme` (Tailwind los necesita en CSS);
 * `tokens.test.ts` verifica que ambos estén sincronizados y que los pares de texto cumplan WCAG AA.
 */
export const colors = {
  crema: '#F6F8F1',
  bosque: '#14432F',
  'bosque-texto': '#35554A',
  musgo: '#4E6B60',
  hoja: '#3FA34D',
  'hoja-600': '#2F8A3D', // solo texto grande (≥ 24px)
  'hoja-700': '#1F6B2C',
  'gloss-mid': '#2A7F38', // centro del degradado `gloss`, donde va el texto blanco
  lima: '#A8E063',
  aqua: '#2EC4B6',
  cielo: '#7CCFF0',
  sol: '#FFD866',
  noche: '#0C1F18',
  'code-keyword': '#1B6F65',
} as const;

export type ColorToken = keyof typeof colors;

/**
 * Series de gráficos, en orden fijo. Validadas con el script de la skill dataviz contra el fondo de vidrio
 * (#F8FBF7): banda de luminosidad, croma, separación CVD (ΔE 18 deutan) y contraste ≥ 3:1.
 * La paleta del plan (§7.2) arrancaba con hoja + aqua: falla el piso de visión normal (ΔE 14,4)
 * y aqua no llega a 3:1 sobre fondo claro. Tritan ΔE 4,2 → siempre con codificación secundaria (forma + leyenda).
 */
export const chartSeries = ['#2F8A3D', '#1D6FA0'] as const;

/** Tinta y grilla de los gráficos: texto en tokens de texto, nunca en el color de la serie. */
export const chartInk = { text: '#35554A', axis: '#4E6B60', grid: '#E4EFE5', baseline: '#9DBFA8', ring: '#FFFFFF' } as const;

/** Fondos claros sobre los que se apoya texto. */
export const surfaces = {
  crema: colors.crema,
  blanco: '#FFFFFF',
  cieloClaro: '#DDF3FB', // tope del degradado `sky`
} as const;

/** Tonos de badges (fondo + texto) tomados del lienzo. */
export const badgeTones = {
  green: { bg: '#E3F3E5', fg: '#1F6B2C' },
  teal: { bg: '#DDF4F1', fg: '#156E66' },
  blue: { bg: '#E0F0FA', fg: '#1D5F80' },
  indigo: { bg: '#E6EEF9', fg: '#2B4C7E' },
  yellow: { bg: '#FFF4CC', fg: '#6B5300' },
} as const;

export type BadgeTone = keyof typeof badgeTones;

/** Luminancia relativa WCAG 2.x de un color hex (#RRGGBB). */
export function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`Color hex inválido: ${hex}`);
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relación de contraste WCAG entre dos colores (1 a 21). */
export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
