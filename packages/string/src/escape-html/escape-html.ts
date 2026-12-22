import { escapeHtmlMarkup } from "../utils/html.util.js";

/**
 * Escapes the five ASCII characters that start HTML markup.
 *
 * `&` becomes `&amp;`, `<` becomes `&lt;`, `>` becomes `&gt;`, `"` becomes
 * `&quot;`, and `'` becomes `&#39;`. This is not a sanitizer. Other
 * characters, including emoji and combining marks, are copied. Nothing
 * throws and no input is mutated.
 *
 * @example
 * escapeHtml(`<a href="x">'`) // "&lt;a href=&quot;x&quot;&gt;&#39;"
 * escapeHtml("Fish & chips") // "Fish &amp; chips"
 * escapeHtml("") // ""
 * @see {@link unescapeHtml} Reverses this escape and numeric references.
 * @see {@link escapeHtmlEntities} Escapes markup and named characters.
 * @see {@link escapeCsv} Quotes a CSV field.
 * @see {@link escapeJavaScriptString} Escapes text for a JavaScript string.
 * @see {@link escapeMarkdown} Escapes Markdown punctuation.
 * @see {@link highlightMatches} Wraps matches and can escape the same characters.
 */
export function escapeHtml(text: string): string {
    return escapeHtmlMarkup(text);
}
