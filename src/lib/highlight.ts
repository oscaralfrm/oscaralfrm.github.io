/**
 * Resaltador mínimo de Python para la ventana de notebook del hero.
 * Solo distingue palabras clave, strings y comentarios: alcanza para 3–4 líneas decorativas
 * sin cargar Shiki ni un tema aparte. Escapa HTML antes de envolver tokens.
 */
const KEYWORDS = new Set([
  'import', 'from', 'as', 'def', 'return', 'for', 'in', 'if', 'else', 'elif',
  'with', 'class', 'lambda', 'and', 'or', 'not', 'None', 'True', 'False',
]);

const TOKEN = /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|([A-Za-z_]\w*)|([^#"'A-Za-z_]+)/g;

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function highlightPython(code: string): string {
  return code.replace(TOKEN, (match, comment, string, word) => {
    const safe = escapeHtml(match);
    if (comment) return `<span class="tok-comment">${safe}</span>`;
    if (string) return `<span class="tok-string">${safe}</span>`;
    if (word && KEYWORDS.has(word)) return `<span class="tok-keyword">${safe}</span>`;
    return safe;
  });
}
