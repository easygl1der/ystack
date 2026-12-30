// Shared CommonMark-aware raw HTML tag & comment detector for YStack doctor and eval probes.

const HTML_COMMENT_RE = /<!--/;
const HTML_TAG_RE = /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^<>]*)?\/?>/g;
const URI_AUTOLINK_RE = /^<(?:https?|mailto|ftp):[^\s<>]+>$/i;
const EMAIL_AUTOLINK_RE = /^<[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+>$/;

export function stripCodeFromMarkdown(markdown) {
  if (!markdown) return '';
  // 1. Strip fenced code blocks (``` or ~~~)
  let out = markdown
    .replace(/^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$/gm, '')
    .replace(/^[ \t]*~~~[\s\S]*?^[ \t]*~~~[ \t]*$/gm, '');
  // 2. Strip multi-backtick and single-backtick inline code spans
  out = out.replace(/(`+)([\s\S]*?)\1/g, '');
  return out;
}

export function findRawHtmlInMarkdown(markdown) {
  const cleaned = stripCodeFromMarkdown(markdown);
  if (HTML_COMMENT_RE.test(cleaned)) {
    return '<!--';
  }
  for (const m of cleaned.matchAll(HTML_TAG_RE)) {
    const token = m[0];
    if (URI_AUTOLINK_RE.test(token) || EMAIL_AUTOLINK_RE.test(token)) {
      continue;
    }
    return token;
  }
  return null;
}

export function hasRawHtmlOutsideCode(markdown) {
  return findRawHtmlInMarkdown(markdown) !== null;
}
