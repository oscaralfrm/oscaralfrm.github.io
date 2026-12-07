import { describe, expect, it } from 'vitest';
import { axeViolations, renderAstro } from '../../../tests/helpers/render-astro';
import { site } from '../../data/site';
import ContactCTA from './ContactCTA.astro';

const render = (lang: 'es' | 'en' = 'es') => renderAstro(ContactCTA, { props: { lang } });

describe('<ContactCTA />', () => {
  it('es la sección #contacto, etiquetada por su H2', async () => {
    const { root } = await render();
    const section = root.querySelector('section#contacto')!;
    expect(section).toHaveAttribute('aria-labelledby', 'contact-title');
    expect(section.querySelector('h2#contact-title')).toHaveTextContent('¿Hacemos algo bueno con datos?');
  });

  it('la acción principal es escribir por email (botón lima con mailto)', async () => {
    const { root } = await render();
    const mail = root.querySelector(`a[href="mailto:${site.email}"]`)!;
    expect(mail).toHaveAttribute('data-variant', 'lime');
    expect(mail.textContent?.replace(/\s+/g, ' ').trim()).toBe(`Escribir a ${site.email}`);
    expect(mail.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('enlaza LinkedIn, GitHub y Kaggle como perfiles propios (rel="me")', async () => {
    const { root } = await render();
    const profiles = [...root.querySelectorAll('a[data-variant="ghost-light"]')];
    expect(profiles.map((a) => [a.textContent?.trim(), a.getAttribute('href')])).toEqual([
      ['LinkedIn', site.linkedin],
      ['GitHub', site.github],
      ['Kaggle', site.kaggle],
    ]);
    profiles.forEach((a) => expect(a.getAttribute('rel')).toContain('me'));
  });

  it('las burbujas son decorativas', async () => {
    const { root } = await render();
    const bubbles = root.querySelectorAll('.bubble');
    expect(bubbles.length).toBeGreaterThanOrEqual(1);
    bubbles.forEach((b) => expect(b).toHaveAttribute('aria-hidden', 'true'));
  });

  it('en inglés traduce título y etiqueta del email', async () => {
    const { root } = await render('en');
    expect(root.querySelector('h2')).toHaveTextContent('Shall we do something good with data?');
    expect(root.querySelector('a[href^="mailto:"]')).toHaveTextContent(`Email ${site.email}`);
  });

  it('no tiene violaciones de accesibilidad', async () => {
    const { html } = await render();
    expect(await axeViolations(html)).toEqual([]);
  });
});
