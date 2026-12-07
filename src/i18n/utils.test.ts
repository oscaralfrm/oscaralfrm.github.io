import { describe, expect, it } from 'vitest';
import es from './es.json';
import en from './en.json';
import {
  defaultLang,
  getLangFromPath,
  getTranslations,
  isLang,
  langs,
  localizePath,
  stripLang,
  switchLangPath,
} from './utils';

/** Lista de claves "a.b.c" con su valor, para comparar diccionarios. */
const flatten = (obj: object, prefix = ''): [string, unknown][] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v] as [string, unknown]],
  );

describe('diccionarios', () => {
  it('es y en tienen exactamente las mismas claves', () => {
    expect(flatten(en).map(([k]) => k).sort()).toEqual(flatten(es).map(([k]) => k).sort());
  });

  it.each([
    ['es', es],
    ['en', en],
  ])('%s no tiene textos vacíos', (_, dict) => {
    expect(flatten(dict).filter(([, v]) => typeof v !== 'string' || v.trim() === '')).toEqual([]);
  });

  // Términos que se escriben igual en ambos idiomas.
  const shared = new Set(['Machine Learning', 'NLP', 'Notebook', 'Data & Analytics', 'Frontend']);

  it('en está traducido (no copia los textos de es, salvo términos compartidos)', () => {
    const same = flatten(en).filter(
      ([k, v]) => !shared.has(v as string) && flatten(es).find(([k2]) => k2 === k)?.[1] === v,
    );
    expect(same).toEqual([]);
  });
});

describe('idiomas', () => {
  it('el idioma por defecto es español y hay dos idiomas', () => {
    expect(defaultLang).toBe('es');
    expect(langs).toEqual(['es', 'en']);
  });

  it('isLang reconoce solo los idiomas configurados', () => {
    expect(isLang('es')).toBe(true);
    expect(isLang('en')).toBe(true);
    expect(isLang('pt')).toBe(false);
    expect(isLang('toString')).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });

  it('getTranslations devuelve el diccionario pedido y cae en español si no existe', () => {
    expect(getTranslations('es').nav.projects).toBe('Proyectos');
    expect(getTranslations('en').nav.projects).toBe('Projects');
    expect(getTranslations('pt')).toBe(es);
    expect(getTranslations(undefined)).toBe(es);
  });
});

describe('rutas por idioma', () => {
  it.each([
    ['/', 'es'],
    ['/proyectos/olist/', 'es'],
    ['/en', 'en'],
    ['/en/', 'en'],
    ['/en/proyectos/olist/', 'en'],
    ['/english/', 'es'],
  ])('getLangFromPath(%s) → %s', (path, lang) => {
    expect(getLangFromPath(path)).toBe(lang);
  });

  it.each([
    ['/', '/'],
    ['/proyectos/olist/', '/proyectos/olist/'],
    ['/en', '/'],
    ['/en/', '/'],
    ['/en/proyectos/olist/', '/proyectos/olist/'],
  ])('stripLang(%s) → %s', (path, expected) => {
    expect(stripLang(path)).toBe(expected);
  });

  it('localizePath no toca el idioma por defecto y prefija el resto', () => {
    expect(localizePath('/', 'es')).toBe('/');
    expect(localizePath('/', 'en')).toBe('/en/');
    expect(localizePath('/#proyectos', 'en')).toBe('/en/#proyectos');
  });

  it('localizePath exige rutas absolutas', () => {
    expect(() => localizePath('#x', 'en')).toThrow(/empezar con/);
  });

  it('switchLangPath va y vuelve entre idiomas', () => {
    expect(switchLangPath('/', 'en')).toBe('/en/');
    expect(switchLangPath('/en/', 'es')).toBe('/');
    expect(switchLangPath('/proyectos/olist/', 'en')).toBe('/en/proyectos/olist/');
    expect(switchLangPath('/en/proyectos/olist/', 'en')).toBe('/en/proyectos/olist/');
  });
});
