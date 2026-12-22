const htmlEscapes: Readonly<Record<string, string>> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};

/**
 * Escapes the five ASCII characters that start HTML markup.
 *
 * @example
 * escapeHtmlMarkup(`<a href="x">'`) // "&lt;a href=&quot;x&quot;&gt;&#39;"
 */
export function escapeHtmlMarkup(text: string): string {
    let escaped = "";
    for (const character of text) {
        escaped += htmlEscapes[character] ?? character;
    }

    return escaped;
}
