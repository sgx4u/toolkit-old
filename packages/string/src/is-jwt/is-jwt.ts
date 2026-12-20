/**
 * Reports whether the text has the three-part shape of a JSON Web Token.
 *
 * The parts are base64url text separated by dots. Padding is not required
 * and is rejected when present. The header and the payload hold JSON, so
 * neither is empty. The signature may be empty, as in an unsecured token.
 * The signature is not verified and the payload is not parsed. Empty text
 * gives `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isJwt("eyJhbGciOiJub25lIn0.e30.") // true
 * isJwt("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2ln") // true
 * isJwt("a.b") // false
 * @see {@link isBase64} Checks Base64 text, including the URL-safe alphabet.
 */
export function isJwt(text: string): boolean {
    const first = text.indexOf(".");
    if (first <= 0) return false;

    const second = text.indexOf(".", first + 1);
    if (second === -1 || second === first + 1) return false;
    if (text.indexOf(".", second + 1) !== -1) return false;

    return (
        isBase64UrlPart(text.slice(0, first), false) &&
        isBase64UrlPart(text.slice(first + 1, second), false) &&
        isBase64UrlPart(text.slice(second + 1), true)
    );
}

/**
 * Whether `part` is base64url text. Empty text is allowed only when
 * `allowEmpty` is `true`.
 */
function isBase64UrlPart(part: string, allowEmpty: boolean): boolean {
    if (part.length === 0) return allowEmpty;
    if (part.length % 4 === 1) return false;

    for (let index = 0; index < part.length; index += 1) {
        if (!isBase64UrlCode(part.charCodeAt(index))) return false;
    }

    return true;
}

/** Whether `code` is in the URL-safe Base64 alphabet. */
function isBase64UrlCode(code: number): boolean {
    return (
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122) ||
        (code >= 48 && code <= 57) ||
        code === 45 ||
        code === 95
    );
}
