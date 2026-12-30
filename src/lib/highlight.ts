/**
 * Resaltador mínimo para las ventanas de código (hero y casos): Python, SQL y JavaScript.
 * Solo distingue palabras clave, strings y comentarios: alcanza para fragmentos cortos
 * sin cargar Shiki ni un tema aparte. Escapa HTML antes de envolver tokens.
 */
export type CodeLang = 'python' | 'sql' | 'javascript';

type Grammar = {
  comment: string;
  string: string;
  keywords: Set<string>;
  /** SQL no distingue mayúsculas en las palabras clave. */
  caseInsensitive?: boolean;
};

const QUOTED = `"(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'`;

const grammars: Record<CodeLang, Grammar> = {
  python: {
    comment: '#[^\\n]*',
    string: QUOTED,
    keywords: new Set([
      'import', 'from', 'as', 'def', 'return', 'for', 'in', 'if', 'else', 'elif',
      'with', 'class', 'lambda', 'and', 'or', 'not', 'None', 'True', 'False',
    ]),
  },
  sql: {
    comment: '--[^\\n]*',
    string: QUOTED,
    caseInsensitive: true,
    keywords: new Set([
      'SELECT', 'FROM', 'WHERE', 'WITH', 'AS', 'LEFT', 'JOIN', 'ON', 'AND', 'OR', 'NOT', 'EXISTS',
      'GROUP', 'BY', 'CREATE', 'TABLE', 'PRIMARY', 'KEY', 'NULL', 'CHECK', 'BETWEEN', 'DEFAULT',
      'GENERATED', 'ALWAYS', 'IDENTITY', 'INSERT', 'INTO', 'VALUES', 'RETURNING', 'INTERVAL',
    ]),
  },
  javascript: {
    comment: '//[^\\n]*',
    string: `${QUOTED}|\`[^\`]*\``,
    keywords: new Set([
      'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'of', 'in', 'new',
      'throw', 'typeof', 'true', 'false', 'null', 'undefined', 'async', 'await',
    ]),
  },
};

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function highlightCode(code: string, lang: CodeLang = 'python'): string {
  const g = grammars[lang];
  // Orden: comentario, string, palabra y, si no, un carácter suelto (se escapa tal cual).
  const token = new RegExp(`(${g.comment})|(${g.string})|([A-Za-z_]\\w*)|([\\s\\S])`, 'g');
  return code.replace(token, (match, comment, string, word) => {
    const safe = escapeHtml(match);
    if (comment) return `<span class="tok-comment">${safe}</span>`;
    if (string) return `<span class="tok-string">${safe}</span>`;
    if (word && g.keywords.has(g.caseInsensitive ? word.toUpperCase() : word)) {
      return `<span class="tok-keyword">${safe}</span>`;
    }
    return safe;
  });
}

/** Atajo para Python (el lenguaje por defecto del hero). */
export function highlightPython(code: string): string {
  return highlightCode(code, 'python');
}
