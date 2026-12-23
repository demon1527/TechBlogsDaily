import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

// DOMPurify binds to the global window when first imported.
globalThis.window = new JSDOM("").window;
const { sanitizeArticleHtml: clean } = await import("../app/lib/security/sanitize.ts");
const { normalizeLinkUrl, isSafeImageUrl } = await import("../app/lib/security/urls.ts");
const { toSlug } = await import("../app/lib/slug.ts");

test("removes script execution vectors and unsafe embedded resources", () => {
  const attacks = [
    "<script>alert(1)</script>",
    '<img src="x" onerror="alert(1)">',
    '<p onclick="alert(1)">x</p>',
    '<a href="javascript:alert(1)">x</a>',
    '<a href="JaVaScRiPt&#58;alert(1)">x</a>',
    '<a href="java\tscript:alert(1)">x</a>',
    '<a href="data:text/html,<script>alert(1)</script>">x</a>',
    '<a href="//evil.example/path">external protocol-relative link</a>',
    '<img src="//evil.example/tracker.png">',
    '<img src="data:image/svg+xml,<svg onload=alert(1)>">',
    '<iframe src="https://evil.example"></iframe>',
    '<object data="x"></object><embed src="x">',
    "<svg><script>alert(1)</script></svg>",
    '<form action="https://evil.example"><input name="p"></form>',
    "<style>body{display:none}</style>",
    '<meta http-equiv="refresh" content="0;url=https://evil.example">',
    '<div style="position:fixed;inset:0">x</div>',
  ];

  for (const attack of attacks) {
    const cleanHtml = clean(attack);
    assert.doesNotMatch(
      cleanHtml,
      /<(script|iframe|object|embed|svg|form|input|style|meta)|\son\w+=|style=|href="[^"]*(script|data):|(?:href|src)="(?:data:|\/\/)/i,
      attack,
    );
  }
});

test("keeps legitimate formatting and safe URLs", () => {
  const html =
    '<h2>Title</h2><p><b>bold</b> <i>italic</i> <u>under</u> ' +
    '<a href="https://example.com/a?b=1">link</a> <a href="/blog">local</a> ' +
    '<a href="mailto:editor@example.com">email</a></p>' +
    "<ul><li>one</li></ul><ol><li>two</li></ol><blockquote>quote</blockquote>" +
    "<pre><code>const a = 1;</code></pre>" +
    '<figure><img src="https://example.com/i.png" alt="i"><figcaption>cap</figcaption></figure>' +
    '<table><tbody><tr><td colspan="2">cell</td></tr></tbody></table>';

  assert.equal(clean(html), html);
});

test("normalizes and rejects link URLs", () => {
  assert.equal(normalizeLinkUrl(" example.com/x "), "https://example.com/x");
  assert.equal(normalizeLinkUrl("/blog"), "/blog");
  assert.equal(normalizeLinkUrl("mailto:a@b.co"), "mailto:a@b.co");
  for (const bad of ["javascript:alert(1)", "data:text/html,x", "//evil.example", "a b", ""]) {
    assert.equal(normalizeLinkUrl(bad), null, bad);
  }
});

test("accepts only HTTPS or local image URLs", () => {
  for (const good of ["", "https://example.com/a.png", "/branding/a.png"]) {
    assert.ok(isSafeImageUrl(good), good);
  }
  for (const bad of ["http://example.com/a.png", "//evil.example/a.png", "javascript:alert(1)"]) {
    assert.ok(!isSafeImageUrl(bad), bad);
  }
});

test("uses one consistent slug format for topics", () => {
  assert.equal(toSlug("Artificial Intelligence"), "artificial-intelligence");
  assert.equal(toSlug("R&D / AI"), "rand-and-ai");
  assert.equal(toSlug("  Space & Science  "), "space-and-science");
});

test("rules and frontend list the same admin UIDs", () => {
  const uids = (file, pattern) =>
    readFileSync(file, "utf8").match(pattern)[1].match(/[A-Za-z0-9]{28}/g).sort();

  assert.deepEqual(
    uids("firestore.rules", /request\.auth\.uid in \[([\s\S]*?)\]/),
    uids("app/lib/firebase/admin.ts", /ADMIN_UIDS = \[([\s\S]*?)\]/),
  );
});
