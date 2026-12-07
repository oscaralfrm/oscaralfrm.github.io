import { describe, expect, it } from 'vitest';
import { axeViolations } from './render-astro';

// Si este helper dejara de detectar errores, todos los "no tiene violaciones" pasarían en falso.
describe('axeViolations (helper)', () => {
  it('detecta una imagen sin alt', async () => {
    const violations = await axeViolations('<img src="x.png">');
    expect(violations.map((v) => v.id)).toContain('image-alt');
  });

  it('detecta un botón sin nombre accesible', async () => {
    const violations = await axeViolations('<button></button>');
    expect(violations.map((v) => v.id)).toContain('button-name');
  });

  it('no reporta nada en HTML correcto', async () => {
    expect(await axeViolations('<h1>Hola</h1><a href="#x">Enlace</a>')).toEqual([]);
  });
});
