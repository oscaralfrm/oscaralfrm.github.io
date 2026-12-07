import type { ProjectData } from '../../src/content/schema';
import type { ProjectCardData } from '../../src/lib/projects';

export const projectData = (over: Partial<ProjectData> = {}): ProjectData => ({
  title: 'Olist: qué hace feliz a un cliente',
  question: '¿Qué factores explican la satisfacción?',
  summary: 'Entregas, reseñas y categorías.',
  context: 'Un marketplace quiere entender qué hace que un cliente vuelva.',
  area: 'analysis',
  domain: 'E-commerce',
  status: 'in-progress',
  stack: ['pandas', 'SQL', 'Plotly'],
  cover: 'bars',
  featured: false,
  order: 1,
  year: 2026,
  ...over,
});

export const projectCard = (over: Partial<ProjectCardData> = {}): ProjectCardData => ({
  ...projectData(over),
  slug: 'olist',
  href: '/proyectos/olist/',
  ...over,
});

/** Tres proyectos de áreas distintas, como en el lienzo. */
export const threeCards = (): ProjectCardData[] => [
  projectCard(),
  projectCard({
    slug: 'hidro',
    href: '/proyectos/hidro/',
    title: 'Petróleo y gas',
    area: 'ml',
    status: 'academic',
    cover: 'line',
    repo: 'https://github.com/example/hidro',
  }),
  projectCard({ slug: 'onu', href: '/proyectos/onu/', title: 'ONU', area: 'nlp', cover: 'bubbles' }),
];
