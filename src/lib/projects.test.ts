import { describe, expect, it } from 'vitest';
import { areas, statuses, type ProjectData } from '../content/schema';
import { badgeTones } from '../design/tokens';
import {
  areaTone,
  presentAreas,
  projectHref,
  sortProjects,
  splitProjectId,
  statusTone,
  toProjectCards,
} from './projects';

const data = (over: Partial<ProjectData> = {}): ProjectData => ({
  title: 'T',
  question: 'Q',
  summary: 'S',
  context: 'C',
  area: 'analysis',
  domain: 'D',
  status: 'in-progress',
  stack: ['pandas'],
  cover: 'bars',
  featured: false,
  order: 99,
  year: 2026,
  ...over,
});

describe('splitProjectId', () => {
  it('separa idioma y slug', () => {
    expect(splitProjectId('es/olist')).toEqual({ lang: 'es', slug: 'olist' });
    expect(splitProjectId('en/un-general-debates')).toEqual({ lang: 'en', slug: 'un-general-debates' });
  });

  it.each(['olist', 'pt/olist', 'es/', ''])('rechaza "%s"', (id) => {
    expect(() => splitProjectId(id)).toThrow(/carpeta de idioma/);
  });
});

describe('projectHref', () => {
  it('arma la ruta del proyecto según el idioma', () => {
    expect(projectHref('olist', 'es')).toBe('/proyectos/olist/');
    expect(projectHref('olist', 'en')).toBe('/en/proyectos/olist/');
  });
});

describe('sortProjects', () => {
  it('ordena por order ascendente y, a igual order, por año descendente', () => {
    const sorted = sortProjects([
      data({ title: 'c', order: 2, year: 2025 }),
      data({ title: 'a', order: 1 }),
      data({ title: 'b', order: 2, year: 2026 }),
    ]);
    expect(sorted.map((p) => p.title)).toEqual(['a', 'b', 'c']);
  });

  it('los destacados van primero', () => {
    const sorted = sortProjects([data({ title: 'x', order: 1 }), data({ title: 'y', order: 5, featured: true })]);
    expect(sorted.map((p) => p.title)).toEqual(['y', 'x']);
  });

  it('no muta el arreglo original', () => {
    const input = [data({ order: 2 }), data({ order: 1 })];
    sortProjects(input);
    expect(input.map((p) => p.order)).toEqual([2, 1]);
  });
});

describe('toProjectCards', () => {
  const entries = [
    { id: 'es/olist', data: data({ title: 'Olist', order: 1 }) },
    { id: 'en/olist', data: data({ title: 'Olist EN', order: 1 }) },
    { id: 'es/hidro', data: data({ title: 'Hidro', order: 2 }) },
  ];

  it('filtra por idioma, agrega slug y href, y ordena', () => {
    expect(toProjectCards(entries, 'es').map((p) => [p.slug, p.href, p.title])).toEqual([
      ['olist', '/proyectos/olist/', 'Olist'],
      ['hidro', '/proyectos/hidro/', 'Hidro'],
    ]);
    expect(toProjectCards(entries, 'en').map((p) => p.href)).toEqual(['/en/proyectos/olist/']);
  });
});

describe('presentAreas', () => {
  it('devuelve las áreas sin repetir, en orden de aparición', () => {
    expect(presentAreas([{ area: 'ml' }, { area: 'analysis' }, { area: 'ml' }])).toEqual(['ml', 'analysis']);
  });
});

describe('tonos', () => {
  it('cada área y cada estado tiene un tono de badge válido', () => {
    areas.forEach((a) => expect(badgeTones).toHaveProperty(areaTone[a]));
    statuses.forEach((s) => expect(badgeTones).toHaveProperty(statusTone[s]));
  });
});
