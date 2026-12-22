const namedEscapes: Readonly<Record<string, string>> = {
    "\n": "\\n",
    "\r": "\\r",
    "\t": "\\t",
    "\b": "\\b",
    "\f": "\\f",
    "\\": "\\\\",
    '"': '\\"',
    "'": "\\'",
    "`": "\\`",
    $: "\\$",
};

/**
 * Escapes text so it can sit inside a JavaScript string literal.
 *
 * Quotes, backslashes, controls, line separators, and the `${` that starts
 * a substitution in a template literal are escaped. `<` is written as
 * `\u003c`, so the result can sit in an inline `<script>` without
 * `</script>` or `<!--` ending it. The result is the literal body, without
 * the surrounding quotes. Nothing throws and no input is mutated.
 *
 * @example
 * escapeJavaScriptString('a"b') // 'a\\"b'
 * escapeJavaScriptString("a\nb") // "a\\nb"
 * escapeJavaScriptString("${a} $b") // "\\${a} $b"
 * @see {@link escapeHtml} Escapes HTML markup characters.
 * @see {@link escapeRegExp} Escapes text for a regular expression.
 */
export function escapeJavaScriptString(text: string): string {
    let escaped = "";
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        const code = text.charCodeAt(index);
        if (character === "$" && text.charAt(index + 1) === "{") {
            escaped += "\\$";
            continue;
        }
        if (
            code <= 0x1f ||
            code === 0x2028 ||
            code === 0x2029 ||
            character === "\\" ||
            character === '"' ||
            character === "'" ||
            character === "`" ||
            character === "<"
        ) {
            escaped +=
                namedEscapes[character] ??
                `\\u${code.toString(16).padStart(4, "0")}`;
            continue;
        }

        escaped += character;
    }

    return escaped;
}
