import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../helpers/render-astro';
import Index from '../../src/pages/index.astro';

const render = () => renderAstro(Index, { request: new Request('https://oscaralfrm.github.io/') });

describe('Página: Home', () => {
  it('tiene exactamente un H1', async () => {
    const { document } = await render();
    expect(document.querySelectorAll('h1')).toHaveLength(1);
  });

  it('tiene los landmarks banner, main y contentinfo, una sola vez cada uno', async () => {
    const { document } = await render();
    expect(document.querySelectorAll('body > header')).toHaveLength(1);
    expect(document.querySelectorAll('main')).toHaveLength(1);
    expect(document.querySelectorAll('body > footer')).toHaveLength(1);
  });

  it('los ids son únicos', async () => {
    const { document } = await render();
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('los enlaces internos de la página apuntan a ids existentes (o a secciones pendientes de la fase 2)', async () => {
    const { document } = await render();
    const pending = new Set(['proyectos', 'marco', 'sobre-mi', 'contacto']);
    const anchors = [...document.querySelectorAll('a[href^="#"], a[href^="/#"]')]
      .map((a) => a.getAttribute('href')!.replace(/^\/?#/, ''))
      .filter(Boolean);
    const missing = anchors.filter((id) => !document.getElementById(id) && !pending.has(id));
    expect(missing).toEqual([]);
  });

  it('no tiene violaciones de accesibilidad en la página completa', async () => {
    const { html } = await render();
    expect(await axeViolations(html)).toEqual([]);
  });
});
