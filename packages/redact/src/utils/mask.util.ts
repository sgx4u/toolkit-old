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
