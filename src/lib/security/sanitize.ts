/**
 * Sanitizes rich-text HTML authored via Tiptap before rendering with dangerouslySetInnerHTML.
 * Strips active tags (script, iframe, object, embed, style, form), inline event handlers,
 * and javascript:/data: URIs while preserving safe prose formatting tags.
 */
export function sanitizeRichHtml(html: string): string {
  if (!html) return "";

  return html
    .replace(/<\s*(script|iframe|object|embed|style|form|meta|link)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|iframe|object|embed|style|form|meta|link)[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html)[\s\S]*?\2/gi, ' $1="#"');
}
