/**
 * Reports whether the text is a CUID.
 *
 * The first character is `c` and the other 24 characters are lowercase
 * letters or digits. The length is 25. Empty text gives `false`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * isCuid("cabcdefghijklmnopqrstuvwx") // true
 * isCuid("abcdefghijklmnopqrstuvwx") // false
 * @see {@link isCuid2} Checks a CUID2.
 * @see {@link isUuid} Checks a UUID.
 * @see {@link isNanoId} Checks a NanoID.
 * @see {@link isUlid} Checks a ULID.
 */
export function isCuid(text: string): boolean {
    if (text.length !== 25 || text.charAt(0) !== "c") return false;

    for (let index = 1; index < text.length; index += 1) {
        if (!isLowerAlphanumeric(text.charCodeAt(index))) return false;
    }

    return true;
}

/** Whether `code` is `a-z` or `0-9`. */
function isLowerAlphanumeric(code: number): boolean {
    return (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
}
