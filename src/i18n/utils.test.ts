import { describe, expect, it } from 'vitest';
import es from './es.json';
import { defaultLang, getTranslations, isLang } from './utils';

describe('i18n', () => {
  it('el idioma por defecto es español', () => {
    expect(defaultLang).toBe('es');
  });

  it('isLang reconoce solo los idiomas configurados', () => {
    expect(isLang('es')).toBe(true);
    expect(isLang('en')).toBe(true);
    expect(isLang('pt')).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });

  it('devuelve el diccionario español para "es"', () => {
    expect(getTranslations('es').nav.projects).toBe('Proyectos');
  });

  it('cae en español con un idioma desconocido o ausente', () => {
    expect(getTranslations('pt')).toBe(es);
    expect(getTranslations(undefined)).toBe(es);
  });

  it('no tiene textos vacíos', () => {
    const walk = (obj: unknown, path: string[] = []): string[] =>
      typeof obj === 'string'
        ? obj.trim() === '' ? [path.join('.')] : []
        : Object.entries(obj as object).flatMap(([k, v]) => walk(v, [...path, k]));
    expect(walk(es)).toEqual([]);
  });
});
