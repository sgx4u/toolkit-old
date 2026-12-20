/**
 * Reports whether the text is a ULID.
 *
 * A ULID is 26 Crockford base32 characters: digits, `A` through `H`, `J`,
 * `K`, `M`, `N`, `P` through `T`, and `V` through `Z`. `I`, `L`, `O` and
 * `U` are excluded. The first character is at most `7`, because a ULID is
 * 128 bits. Matching is case-insensitive and folds ASCII only, so the
 * Kelvin sign does not match `K`. Empty text gives `false`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * isUlid("01ARZ3NDEKTSV4RRFFQ69G5FAV") // true
 * isUlid("01ARZ3NDEKTSV4RRFFQ69G5FAI") // false
 * isUlid("7ZZZZZZZZZZZZZZZZZZZZZZZZZ") // true
 * @see {@link isUuid} Checks a UUID.
 * @see {@link isCuid} Checks a CUID.
 * @see {@link isNanoId} Checks a NanoID.
 */
export function isUlid(text: string): boolean {
    if (text.length !== 26) return false;

    const first = asciiUpper(text.charCodeAt(0));
    if (first < 48 || first > 55) return false;

    for (let index = 1; index < text.length; index += 1) {
        if (!isCrockford(asciiUpper(text.charCodeAt(index)))) return false;
    }

    return true;
}

/** Upper-cases an ASCII letter and leaves every other code unit as it is. */
function asciiUpper(code: number): number {
    return code >= 97 && code <= 122 ? code - 32 : code;
}

/** Whether `code` is a Crockford base32 character in upper case. */
function isCrockford(code: number): boolean {
    if (code >= 48 && code <= 57) return true;
    if (code < 65 || code > 90) return false;

    return code !== 73 && code !== 76 && code !== 79 && code !== 85;
}
