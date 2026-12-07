/** Datos del sitio que no dependen del idioma. */
export const site = {
  name: 'Oscar Romero',
  handle: '@oscaralfrm',
  url: 'https://oscaralfrm.github.io',
  github: 'https://github.com/oscaralfrm',
  cv: '/cv/Oscar-Romero-CV.pdf',
  stack: ['Python', 'pandas', 'scikit-learn', 'SQL', 'React', 'TypeScript'],
} as const;

/** Anclas de las secciones de la Home, en orden. */
export const sections = {
  home: 'inicio',
  projects: 'proyectos',
  framework: 'marco',
  about: 'sobre-mi',
  contact: 'contacto',
} as const;
