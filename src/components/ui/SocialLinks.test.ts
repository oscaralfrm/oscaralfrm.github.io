import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { site } from '../../data/site';
import SocialLinks from './SocialLinks.astro';

const render = () => renderAstro(SocialLinks, { props: { label: 'Perfiles' } });

describe('<SocialLinks />', () => {
  it('es una lista etiquetada con LinkedIn, GitHub y Kaggle, en ese orden', async () => {
    const { root } = await render();
    const list = root.querySelector('ul[data-social]')!;
    expect(list).toHaveAttribute('aria-label', 'Perfiles');
    const links = [...list.querySelectorAll('a')];
    expect(links.map((a) => a.getAttribute('aria-label'))).toEqual(['LinkedIn', 'GitHub', 'Kaggle']);
    expect(links.map((a) => a.getAttribute('href'))).toEqual([site.linkedin, site.github, site.kaggle]);
  });

  it('cada enlace es un ícono decorativo con área táctil de 44 px y rel="me"', async () => {
    const { root } = await render();
    for (const a of root.querySelectorAll('a')) {
      expect(a).toHaveClass('size-11');
      expect(a.getAttribute('rel')).toContain('me');
      const svg = a.querySelector('svg')!;
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg.querySelector('path')!.getAttribute('d')!.length).toBeGreaterThan(40);
    }
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await render();
    expect(await axeViolations(html)).toEqual([]);
  });
});
