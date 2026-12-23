import { splitGraphemes } from "@sgx4u/string-toolkit";

/**
 * Reads a mask character and keeps its first grapheme.
 *
 * An omitted or empty value is `"*"`.
 *
 * @example
 * readMaskGrapheme("#x") // "#"
 */
export function readMaskGrapheme(maskCharacter: string | undefined): string {
    const mask = maskCharacter ?? "*";
    if (mask.length === 0) return "*";

    return splitGraphemes(mask)[0] as string;
}

/** Writes `count` copies of `mask`, one for each masked unit. */
export function repeatMask(mask: string, count: number): string {
    let masked = "";
    for (let index = 0; index < count; index += 1) masked += mask;

    return masked;
}

/**
 * Masks every digit except the last `visibleCount`, and keeps every other
 * character. All digits are masked when there are no more than that, and text
 * without a digit gives `undefined`.
 *
 * @example
 * maskDigits("55-0147", "*", 2) // "**-**47"
 */
export function maskDigits(
    text: string,
    mask: string,
    visibleCount: number,
): string | undefined {
    const graphemes = splitGraphemes(text);
    const digitIndexes: number[] = [];
    for (let index = 0; index < graphemes.length; index += 1) {
        if (startsWithDigit(graphemes[index] as string)) {
            digitIndexes.push(index);
        }
    }

    if (digitIndexes.length === 0) return undefined;

    // A visible part as long as the value would show all of it.
    const shown = digitIndexes.length > visibleCount ? visibleCount : 0;
    const visibleDigits = new Set(
        digitIndexes.slice(digitIndexes.length - shown),
    );
    let masked = "";
    for (let index = 0; index < graphemes.length; index += 1) {
        const grapheme = graphemes[index] as string;
        if (startsWithDigit(grapheme) && !visibleDigits.has(index)) {
            masked += mask;
            continue;
        }

        masked += grapheme;
    }

    return masked;
}

/** Whether a grapheme starts with a digit, even when a mark follows it. */
function startsWithDigit(grapheme: string): boolean {
    return /^\p{Nd}/u.test(grapheme);
}
