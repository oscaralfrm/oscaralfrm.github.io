import es from './es.json';

export const languages = { es: 'Español', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'es';

export type Dictionary = typeof es;

// EN llega en la fase 3: hasta entonces, cae en español.
const dictionaries: Record<Lang, Dictionary> = { es, en: es };

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && value in languages;
}

/** Devuelve el diccionario del idioma; si el idioma no existe, el del idioma por defecto. */
export function getTranslations(lang: string | undefined): Dictionary {
  return dictionaries[isLang(lang) ? lang : defaultLang];
}
