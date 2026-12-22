import type { SpellNumberArgumentsType } from "./spell-number.type.js";

const ones = [
    "zero",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
];

const tens = [
    "",
    "",
    "twenty",
    "thirty",
    "forty",
    "fifty",
    "sixty",
    "seventy",
    "eighty",
    "ninety",
];

/** Short-scale names, from thousand up to decillion. */
const scales = [
    "",
    "thousand",
    "million",
    "billion",
    "trillion",
    "quadrillion",
    "quintillion",
    "sextillion",
    "septillion",
    "octillion",
    "nonillion",
    "decillion",
];

/** One more than the largest value that still has a scale name. */
const exclusiveMaximum = 10n ** 36n;

/**
 * Writes a whole number in English words.
 *
 * The call takes the number itself or one arguments object. A number must
 * be a safe integer; a bigint may be larger. Short scale is used up to
 * decillion. `123` is `"one hundred twenty-three"`, and `-5` is
 * `"minus five"`. With `britishAnd`, `123` is
 * `"one hundred and twenty-three"`. A number that is not a safe integer,
 * or whose absolute value is past the largest named scale, gives
 * `undefined`. Nothing throws and no input is mutated.
 *
 * @example
 * spellNumber(123) // "one hundred twenty-three"
 * spellNumber(-5) // "minus five"
 * spellNumber({ count: 123, britishAnd: true })
 * // "one hundred and twenty-three"
 * spellNumber(1.5) // undefined
 * @see {@link getOrdinal} Writes an English ordinal such as `1st`.
 */
export function spellNumber(
    input: number | bigint | SpellNumberArgumentsType,
): string | undefined {
    const count = typeof input === "object" ? input.count : input;
    const britishAnd =
        typeof input === "object" ? (input.britishAnd ?? false) : false;
    const value = readWholeNumber(count);
    if (value === undefined) return undefined;

    const negative = value < 0n;
    const absolute = negative ? -value : value;
    if (absolute >= exclusiveMaximum) return undefined;
    const words = spellAbsolute(absolute, britishAnd);

    return negative ? `minus ${words}` : words;
}

/** `count` as a bigint when it is a whole number this function can read. */
function readWholeNumber(count: number | bigint): bigint | undefined {
    if (typeof count === "bigint") return count;
    if (!Number.isSafeInteger(count)) return undefined;

    return BigInt(count);
}

/** English words for a non-negative value below `exclusiveMaximum`. */
function spellAbsolute(value: bigint, britishAnd: boolean): string {
    if (value === 0n) return "zero";

    const groups: number[] = [];
    let remaining = value;
    while (remaining > 0n) {
        groups.push(Number(remaining % 1000n));
        remaining /= 1000n;
    }

    const parts: string[] = [];
    for (let index = groups.length - 1; index >= 0; index -= 1) {
        const group = groups[index]!;
        if (group === 0) continue;
        const scale = scales[index]!;
        const spoken = spellBelowThousand(group, britishAnd);
        parts.push(scale === "" ? spoken : `${spoken} ${scale}`);
    }

    if (!britishAnd) return parts.join(" ");

    return joinBritish(parts, groups);
}

/**
 * Joins scale parts with British `and` before a final remainder of 1 to 99.
 */
function joinBritish(
    parts: readonly string[],
    groups: readonly number[],
): string {
    if (parts.length <= 1) return parts[0] ?? "";
    const onesGroup = groups[0] ?? 0;
    if (onesGroup > 0 && onesGroup < 100) {
        return `${parts.slice(0, -1).join(" ")} and ${parts[parts.length - 1]}`;
    }

    return parts.join(" ");
}

/** English words for `value` from 0 to 999. */
function spellBelowThousand(value: number, britishAnd: boolean): string {
    const hundred = Math.floor(value / 100);
    const rest = value % 100;
    if (hundred === 0) return spellBelowHundred(rest);

    const head = `${ones[hundred]} hundred`;
    if (rest === 0) return head;
    const tail = spellBelowHundred(rest);

    return britishAnd ? `${head} and ${tail}` : `${head} ${tail}`;
}

/** English words for `value` from 0 to 99. */
function spellBelowHundred(value: number): string {
    if (value < 20) return ones[value]!;
    const ten = Math.floor(value / 10);
    const one = value % 10;
    if (one === 0) return tens[ten]!;

    return `${tens[ten]}-${ones[one]}`;
}
