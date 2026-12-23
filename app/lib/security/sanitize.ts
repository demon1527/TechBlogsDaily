import DOMPurify from "dompurify";

const ALLOWED_TAGS = [
  "p", "br", "div", "span", "hr",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "sub", "sup",
  "ul", "ol", "li", "blockquote", "pre", "code",
  "a", "img", "figure", "figcaption",
  "table", "thead", "tbody", "tr", "th", "td",
];

const ALLOWED_ATTR = [
  "href", "title", "src", "alt", "width", "height", "colspan", "rowspan",
];

/**
 * Allowlist sanitizer for article HTML. Run it on everything that reaches
 * innerHTML or dangerouslySetInnerHTML. It needs a DOM: without one it returns
 * an empty string rather than passing unchecked HTML through.
 */
export function sanitizeArticleHtml(html: string): string {
  if (!DOMPurify.isSupported) return "";

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    // Permit web/email links and ordinary relative URLs, but not protocol-
    // relative URLs (//host), data:, javascript:, or unknown URI schemes.
    ALLOWED_URI_REGEXP:
      /^(?:(?:https?:\\/\\/|mailto:)[^\\s]+|\\/(?!\\/)[^\\s]*|#[^\\s]*|[a-z0-9._~-]+(?:\\/[^\\s]*)?(?:\\?[^\\s]*)?(?:#[^\\s]*)?)$/i,
  });
}
