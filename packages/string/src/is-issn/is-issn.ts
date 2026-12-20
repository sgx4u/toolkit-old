import { isAsciiDigits } from "../utils/checksum.util.js";

/**
 * Reports whether text is an ISSN.
 *
 * The form is eight characters, and the last may be `X`. One hyphen after
 * the fourth character is optional. Spaces are ignored. The weighted sum
 * uses weights 8 through 1 and must be divisible by 11. A hyphen in any
 * other place, a failed check digit and empty text give `false`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * isIssn("0378-5955") // true
 * isIssn("03785955") // true
 * isIssn("0378-5954") // false
 * @see {@link isIsbn} Checks an ISBN, which also uses a mod-11 check.
 */
export function isIssn(text: string): boolean {
    const compact = stripSpaces(text);
    const digits = compact.includes("-")
        ? hyphenatedDigits(compact)
        : issnDigits(compact);
    if (digits === undefined) return false;

    return passesIssn(digits);
}

/** Removes spaces. Other characters stay. */
function stripSpaces(text: string): string {
    let compact = "";
    for (let index = 0; index < text.length; index += 1) {
        if (text.charCodeAt(index) === 32) continue;

        compact += text.charAt(index);
    }

    return compact;
}

/** Reads `NNNN-NNNC` and returns the eight characters. */
function hyphenatedDigits(text: string): string | undefined {
    if (text.length !== 9 || text.charAt(4) !== "-") return undefined;

    return issnDigits(text.slice(0, 4) + text.slice(5));
}

/** Whether `text` is eight ISSN characters. */
function issnDigits(text: string): string | undefined {
    if (text.length !== 8) return undefined;
    if (!isAsciiDigits(text.slice(0, 7))) return undefined;

    const last = text.charAt(7);
    if (!isAsciiDigits(last) && last !== "X" && last !== "x") return undefined;

    return text;
}

/** Whether `digits` passes the ISSN mod-11 check. */
function passesIssn(digits: string): boolean {
    let sum = 0;
    for (let index = 0; index < 8; index += 1) {
        const character = digits.charAt(index);
        const number =
            index === 7 && (character === "X" || character === "x")
                ? 10
                : digits.charCodeAt(index) - 48;
        sum += number * (8 - index);
    }

    return sum % 11 === 0;
}
