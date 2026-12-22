const romanPairs: readonly (readonly [number, string])[] = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
];

/**
 * Writes `value` as a standard Roman numeral. `value` is from 1 to 3999.
 *
 * @example
 * writeRomanNumeral(4) // "IV"
 */
export function writeRomanNumeral(value: number): string {
    let remaining = value;
    let result = "";
    for (const [amount, numeral] of romanPairs) {
        while (remaining >= amount) {
            result += numeral;
            remaining -= amount;
        }
    }

    return result;
}

/**
 * Reads a standard Roman numeral, or `undefined` when `text` is not one.
 *
 * @example
 * readRomanNumeral("xiv") // 14
 */
export function readRomanNumeral(text: string): number | undefined {
    if (text.length === 0) return undefined;
    const upper = text.toUpperCase();
    let index = 0;
    let total = 0;
    for (const [amount, numeral] of romanPairs) {
        while (upper.startsWith(numeral, index)) {
            total += amount;
            index += numeral.length;
            if (total > 3999) return undefined;
        }
    }
    if (index !== upper.length || total < 1) return undefined;

    return writeRomanNumeral(total) === upper ? total : undefined;
}
