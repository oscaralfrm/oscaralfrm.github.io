import es from './es.json';
import en from './en.json';

export const languages = { es: 'Español', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'es';
export const langs = Object.keys(languages) as Lang[];

export type Dictionary = typeof es;

// Tipar `en` como Dictionary hace que TypeScript marque cualquier clave que falte.
const dictionaries: Record<Lang, Dictionary> = { es, en };

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && Object.hasOwn(languages, value);
}

/** Devuelve el diccionario del idioma; si el idioma no existe, el del idioma por defecto. */
export function getTranslations(lang: string | undefined): Dictionary {
  return dictionaries[isLang(lang) ? lang : defaultLang];
}

/** Idioma de una ruta: `/en/...` → en; cualquier otra → es (sin prefijo). */
export function getLangFromPath(pathname: string): Lang {
  const first = pathname.split('/')[1];
  return isLang(first) && first !== defaultLang ? first : defaultLang;
}

/** Quita el prefijo de idioma: `/en/proyectos/x/` → `/proyectos/x/`, `/en` → `/`. */
export function stripLang(pathname: string): string {
  const lang = getLangFromPath(pathname);
  if (lang === defaultLang) return pathname || '/';
  const rest = pathname.slice(lang.length + 1);
  return rest.startsWith('/') ? rest : `/${rest}`;
}

/** Agrega el prefijo del idioma a una ruta sin idioma: (`/#proyectos`, en) → `/en/#proyectos`. */
export function localizePath(path: string, lang: Lang): string {
  if (!path.startsWith('/')) throw new Error(`La ruta debe empezar con "/": ${path}`);
  return lang === defaultLang ? path : `/${lang}${path}`;
}

/** Ruta equivalente en otro idioma. */
export function switchLangPath(pathname: string, target: Lang): string {
  return localizePath(stripLang(pathname), target);
}
