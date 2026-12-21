import { isAsciiDigits, passesGtin } from "../utils/checksum.util.js";

/**
 * Reports whether text is an ISBN-10 or ISBN-13.
 *
 * Hyphens and spaces are ignored. ISBN-10 may end in `X`, which has value
 * 10, and the weighted sum is divisible by 11. ISBN-13 starts with `978` or
 * `979` and uses the GTIN alternating 1 and 3 weights. Any other shape,
 * a failed check digit and empty text give `false`. Nothing throws and no
 * input is mutated.
 *
 * @example
 * isIsbn("0-306-40615-2") // true
 * isIsbn("978-0-306-40615-7") // true
 * isIsbn("978-3-16-148410-0") // true
 * isIsbn("0-306-40615-3") // false
 * @see {@link isEan} Checks an EAN, which uses the same GTIN weight.
 * @see {@link isGtin} Checks a GTIN, which uses the same check digit.
 * @see {@link isIssn} Checks an ISSN, which also uses a mod-11 check.
 * @see {@link isIsin} Checks an ISIN.
 */
export function isIsbn(text: string): boolean {
    const compact = stripSpacesAndHyphens(text);
    if (isIsbn10Shape(compact)) return passesIsbn10(compact);
    if (isIsbn13Shape(compact)) return passesGtin(compact);

    return false;
}

/** Removes spaces and hyphens. Other characters stay. */
function stripSpacesAndHyphens(text: string): string {
    let compact = "";
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code === 32 || code === 45) continue;

        compact += text.charAt(index);
    }

    return compact;
}

/** Whether `compact` has the ISBN-10 shape. */
function isIsbn10Shape(compact: string): boolean {
    if (compact.length !== 10) return false;
    if (!isAsciiDigits(compact.slice(0, 9))) return false;

    const last = compact.charAt(9);
    return isAsciiDigits(last) || last === "X" || last === "x";
}

/** Whether `compact` has the ISBN-13 shape. */
function isIsbn13Shape(compact: string): boolean {
    return (
        compact.length === 13 &&
        (compact.startsWith("978") || compact.startsWith("979")) &&
        isAsciiDigits(compact)
    );
}

/** Whether `digits` passes the ISBN-10 mod-11 check. */
function passesIsbn10(digits: string): boolean {
    let sum = 0;
    for (let index = 0; index < 10; index += 1) {
        const character = digits.charAt(index);
        const number =
            index === 9 && (character === "X" || character === "x")
                ? 10
                : digits.charCodeAt(index) - 48;
        sum += number * (10 - index);
    }

    return sum % 11 === 0;
}
