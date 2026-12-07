import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { langs } from '../i18n/utils';
import { sections, site } from './site';

describe('site', () => {
  it.each(langs)('el CV en "%s" existe en public/', (lang) => {
    const file = new URL(`../../public${site.cv[lang]}`, import.meta.url);
    expect(existsSync(file)).toBe(true);
  });

  it('los perfiles externos son URLs https', () => {
    for (const url of [site.url, site.github, site.linkedin, site.kaggle]) {
      expect(new URL(url).protocol).toBe('https:');
    }
  });

  it('el email tiene formato válido', () => {
    expect(site.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
  });

  it('las anclas de sección son únicas y válidas como id', () => {
    const ids = Object.values(sections);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^[a-z][a-z0-9-]*$/));
  });
});
