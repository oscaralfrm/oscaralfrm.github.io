import type { Lang } from '../i18n/utils';

/** Datos del sitio que no dependen del idioma (salvo el CV, que tiene una versión por idioma). */
export const site = {
  name: 'Oscar Romero',
  handle: '@oscaralfrm',
  url: 'https://oscaralfrm.github.io',
  email: 'oscaralfrm1996@gmail.com',
  github: 'https://github.com/oscaralfrm',
  linkedin: 'https://www.linkedin.com/in/oscaralfrm',
  kaggle: 'https://www.kaggle.com/oscaralfrm',
  cv: {
    es: '/cv/Oscar-Romero-CV-ES.pdf',
    en: '/cv/Oscar-Romero-Resume-EN.pdf',
  } satisfies Record<Lang, string>,
  stack: ['Python', 'pandas', 'scikit-learn', 'SQL', 'Excel', 'Power BI', 'Tableau'],
} as const;

/** Anclas de las secciones de la Home, en orden. Iguales en ambos idiomas. */
export const sections = {
  home: 'inicio',
  projects: 'proyectos',
  framework: 'marco',
  about: 'sobre-mi',
  contact: 'contacto',
} as const;
