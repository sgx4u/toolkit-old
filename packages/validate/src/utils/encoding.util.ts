/**
 * Reports whether `text` is one or more hexadecimal digits, in either case.
 *
 * @example
 * isHexText("deadBEEF") // true
 * isHexText("") // false
 */
export function isHexText(text: string): boolean {
    if (text.length === 0) return false;

    for (let index = 0; index < text.length; index += 1) {
        if (!isHexDigit(text.charCodeAt(index))) return false;
    }

    return true;
}

/**
 * Reports whether `text` is exactly `length` hexadecimal digits.
 *
 * @example
 * isHexTextOfLength("aa", 2) // true
 */
export function isHexTextOfLength(text: string, length: number): boolean {
    return text.length === length && isHexText(text);
}

/** Whether `code` is `0-9`, `A-F` or `a-f`. */
function isHexDigit(code: number): boolean {
    return (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 70) ||
        (code >= 97 && code <= 102)
    );
}
