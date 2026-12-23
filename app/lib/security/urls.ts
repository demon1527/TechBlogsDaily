/** Returns a safe href for a link typed into the editor, or null to reject it. */
export function normalizeLinkUrl(input: string): string | null {
  const value = input.trim();

  if (!value || /[\s\u0000-\u001f\\]/.test(value)) return null;
  if (value.startsWith("//")) return null;
  if (value.startsWith("/") || value.startsWith("#")) return value;
  if (/^(https?:\/\/|mailto:)./i.test(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;

  return `https://${value}`;
}

/** Mirrors validImageUrl() in firestore.rules. */
export function isSafeImageUrl(input: string): boolean {
  return (
    input === "" ||
    (input.length <= 2000 && /^(https:\/\/[^ ]+|\/[^/ ][^ ]*)$/.test(input))
  );
}
