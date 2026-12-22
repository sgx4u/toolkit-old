/**
 * Weighted sum of `value` as used by the country tax and identity rules.
 *
 * Each character is looked up in `alphabet` (digits and `A`–`Z` by default).
 * Weights cycle. When `modulus` is greater than 0 the running total is reduced
 * after every term, matching the published stdnum helper. A negative product
 * is lifted by `modulus` first. `sumByDigit` adds the decimal digits of a
 * product above 9 before that reduction.
 *
 * @example
 * weightedSum("123456782", { weights: [1, 4, 3, 7, 5, 8, 6, 9, 10], modulus: 11 }) // 0
 */
export function weightedSum(
    value: string,
    options: {
        weights: readonly number[];
        modulus: number;
        alphabet?: string;
        reverse?: boolean;
        sumByDigit?: boolean;
    },
): number {
    const alphabet = options.alphabet ?? "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const modulus = options.modulus;
    const weights = options.weights;
    const weightCount = weights.length;
    const characters = options.reverse ? [...value].reverse() : [...value];
    let total = 0;
    for (let index = 0; index < characters.length; index += 1) {
        const character = characters[index] ?? "";
        const digit = alphabet.indexOf(character);
        const weight = weights[index % weightCount] ?? 1;
        let product = digit * weight;
        if (modulus > 0) {
            while (product < 0) product += modulus;
        }
        if (options.sumByDigit === true && product > 9) {
            total += sumDigits(product);
        } else {
            total += product;
        }
        if (modulus > 0) total %= modulus;
    }

    return total;
}

/** Adds the decimal digits of a non-negative integer. */
function sumDigits(value: number): number {
    let remaining = value;
    let sum = 0;
    while (remaining > 0) {
        sum += remaining % 10;
        remaining = Math.floor(remaining / 10);
    }

    return sum;
}
