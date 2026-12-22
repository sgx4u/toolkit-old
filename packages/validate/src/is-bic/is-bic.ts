/**
 * Reports whether text is a BIC, also called a SWIFT code.
 *
 * The form is 8 or 11 characters: four bank letters, two country letters,
 * two location characters that are letters or digits, and an optional
 * three-character branch. Matching is case-insensitive. Spaces are rejected.
 * Empty text and any other shape give `false`. Nothing throws and no input
 * is mutated.
 *
 * @example
 * isBic("DEUTDEFF") // true
 * isBic("DEUTDEFF500") // true
 * isBic("deutdeff") // true
 * isBic("DEUT") // false
 * @see {@link isIban} Checks an international bank account number.
 * @see {@link isBankCode} Checks a national bank code.
 */
export function isBic(text: string): boolean {
    if (text.length !== 8 && text.length !== 11) return false;

    for (let index = 0; index < 6; index += 1) {
        if (!isAsciiLetter(text.charCodeAt(index))) return false;
    }

    for (let index = 6; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (!isAsciiLetter(code) && !isAsciiDigit(code)) return false;
    }

    return true;
}

/** Whether `code` is `A-Z` or `a-z`. */
function isAsciiLetter(code: number): boolean {
    return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

/** Whether `code` is `0-9`. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}
