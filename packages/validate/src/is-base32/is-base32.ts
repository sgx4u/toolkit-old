/**
 * Reports whether the text is RFC 4648 Base32.
 *
 * The alphabet is `A-Z` and `2-7`, compared without case. Padding is
 * optional. When padding is present the total length is a multiple of 8
 * and the pad count matches the body. Empty text is the encoding of empty
 * bytes, so it is `true`. Nothing throws and no input is mutated.
 *
 * @example
 * isBase32("MZXW6===") // true
 * isBase32("MZXW6YQ") // true
 * isBase32("018") // false
 * isBase32("") // true
 * @see {@link isBase64} Checks Base64 text.
 * @see {@link isHexadecimal} Checks hexadecimal digits.
 */
export function isBase32(text: string): boolean {
    if (text.length === 0) return true;

    let paddingIndex = -1;
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code === 61) {
            if (paddingIndex === -1) paddingIndex = index;
            continue;
        }
        if (paddingIndex !== -1) return false;
        if (!isBase32Code(code)) return false;
    }

    const padCount = paddingIndex === -1 ? 0 : text.length - paddingIndex;
    if (padCount > 6) return false;
    if (paddingIndex !== -1 && text.length % 8 !== 0) return false;

    const remainder = (paddingIndex === -1 ? text.length : paddingIndex) % 8;
    return (
        remainder === 0 ||
        remainder === 2 ||
        remainder === 4 ||
        remainder === 5 ||
        remainder === 7
    );
}

/** Whether `code` is `A-Z`, `a-z` or `2-7`. */
function isBase32Code(code: number): boolean {
    return (
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122) ||
        (code >= 50 && code <= 55)
    );
}
