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

function isSafeArticleUri(value: string, attribute: string): boolean {
  const uri = value.trim();

  if (!uri || /[\u0000-\u0020\\]/.test(uri) || uri.startsWith("//")) {
    return false;
  }

  if (attribute === "href" && /^mailto:[^\s]+$/i.test(uri)) {
    return true;
  }

  if (/^https:\/\/[^\s]+$/i.test(uri)) {
    return true;
  }

  if (attribute === "href" && /^http:\/\/[^\s]+$/i.test(uri)) {
    return true;
  }

  if (uri.startsWith("/") || uri.startsWith("#")) {
    return true;
  }

  // Ordinary relative paths are allowed; any explicit non-web scheme is not.
  return !/^[a-z][a-z0-9+.-]*:/i.test(uri);
}

// DOMPurify intentionally permits data: images by default. Apply an
// attribute-specific check so SVG/data images and protocol-relative resources
// are rejected as well, without blocking normal HTTPS images or article links.
DOMPurify.addHook("uponSanitizeAttribute", (_node, data) => {
  if (
    (data.attrName === "href" || data.attrName === "src") &&
    !isSafeArticleUri(data.attrValue, data.attrName)
  ) {
    data.keepAttr = false;
  }
});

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
    ALLOWED_URI_REGEXP:
      /^(?:(?:https?:\/\/|mailto:)[^\s]+|\/(?!\/)[^\s]*|#[^\s]*|[a-z0-9._~-]+(?:\/[^\s]*)?(?:\?[^\s]*)?(?:#[^\s]*)?)$/i,
  });
}
