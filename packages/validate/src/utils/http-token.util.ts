/**
 * Reports whether `text` is an HTTP token: one or more characters from
 * the RFC 9110 token alphabet.
 *
 * @example
 * isHttpToken("text") // true
 * isHttpToken("") // false
 */
export function isHttpToken(text: string): boolean {
    if (text.length === 0) return false;

    for (let index = 0; index < text.length; index += 1) {
        if (!isHttpTokenCode(text.charCodeAt(index))) return false;
    }

    return true;
}

/** Whether `code` is in the HTTP token alphabet. */
function isHttpTokenCode(code: number): boolean {
    if (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122)
    ) {
        return true;
    }

    return (
        code === 33 ||
        code === 35 ||
        code === 36 ||
        code === 37 ||
        code === 38 ||
        code === 39 ||
        code === 42 ||
        code === 43 ||
        code === 45 ||
        code === 46 ||
        code === 94 ||
        code === 95 ||
        code === 96 ||
        code === 124 ||
        code === 126
    );
}
