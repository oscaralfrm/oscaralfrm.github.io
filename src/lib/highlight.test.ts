import { describe, expect, it } from 'vitest';
import { escapeHtml, highlightPython } from './highlight';

describe('escapeHtml', () => {
  it('escapa los 5 caracteres especiales', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});

describe('highlightPython', () => {
  it('marca palabras clave', () => {
    expect(highlightPython('import pandas as pd')).toBe(
      '<span class="tok-keyword">import</span> pandas <span class="tok-keyword">as</span> pd',
    );
  });

  it('no marca identificadores que contienen una palabra clave', () => {
    expect(highlightPython('important = asdf')).toBe('important = asdf');
  });

  it('marca strings con comillas simples y dobles', () => {
    expect(highlightPython(`pd.read_csv("datos.csv")`)).toBe(
      'pd.read_csv(<span class="tok-string">&quot;datos.csv&quot;</span>)',
    );
    expect(highlightPython(`x['valor']`)).toContain('<span class="tok-string">&#39;valor&#39;</span>');
  });

  it('no marca palabras clave dentro de strings', () => {
    expect(highlightPython('"import"')).toBe('<span class="tok-string">&quot;import&quot;</span>');
  });

  it('marca comentarios hasta el fin de línea', () => {
    expect(highlightPython('x = 1  # total\ny')).toBe('x = 1  <span class="tok-comment"># total</span>\ny');
  });

  it('escapa HTML del código (no hay inyección)', () => {
    const out = highlightPython('a < b and "<script>"');
    expect(out).not.toContain('<script>');
    expect(out).toContain('a &lt; b');
  });

  it('conserva saltos de línea', () => {
    expect(highlightPython('a\nb').split('\n')).toHaveLength(2);
  });
});
