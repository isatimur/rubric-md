// Text helpers: HTML escaping, text direction, inline Markdown and notes to HTML.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

/**
 * Inline Markdown: **bold**, *italic* and `code`. The text is escaped first,
 * so the only tags in the output are the three this function adds.
 */
export function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?![*\w])/g, '$1<em>$2</em>');
}

const BULLET = /^[-*•]\s+/;

/**
 * Turn short notes into safe HTML.
 * A blank line starts a new paragraph. A block where every line starts with
 * "- " becomes a list. A single newline inside a paragraph becomes <br>.
 */
export function notesToHtml(notes) {
  const blocks = String(notes ?? '').replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n/);
  const out = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => BULLET.test(l))) {
      out.push(`<ul>${lines.map((l) => `<li dir="auto">${inline(l.replace(BULLET, ''))}</li>`).join('')}</ul>`);
    } else {
      out.push(`<p dir="auto">${lines.map(inline).join('<br>')}</p>`);
    }
  }
  return out.join('');
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

/** A short id from a title: lower case letters and digits joined by dashes. */
export function slug(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/** Format a number with at most one decimal and no trailing ".0". */
export function num(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '';
  return String(Math.round(n * 10) / 10);
}
