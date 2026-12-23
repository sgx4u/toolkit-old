import { ID_ALPHABETS } from "../constants/id-alphabets.constant.js";
import { readInteger } from "./integer.util.js";
import { readAlphabet } from "./random.util.js";

/** The largest number an id can hold. */
export const maximumNumericId: bigint = (1n << 64n) - 1n;

/** How often a number is scrambled. */
const rounds = 3;

/** What both directions work from. */
export type NumericIdSettingsType = {
    characters: string[];
    minimumLength: number;
};

/**
 * Checks the alphabet and the minimum length.
 *
 * @throws {RangeError} When one of them is out of range.
 * @example
 * readNumericIdSettings({ functionName: "encodeNumericId" }).minimumLength // 6
 */
export function readNumericIdSettings({
    alphabet = ID_ALPHABETS.base62,
    functionName,
    minimumLength = 6,
}: {
    alphabet?: string | undefined;
    functionName: string;
    minimumLength?: number | undefined;
}): NumericIdSettingsType {
    return {
        characters: readAlphabet({ alphabet, functionName }),
        minimumLength: readInteger({
            functionName,
            name: "minimumLength",
            value: minimumLength,
            minimum: 1,
            maximum: 64,
        }),
    };
}

/**
 * Returns how many digits of `base` the number `value` needs.
 *
 * @example
 * countDigits({ value: 100n, base: 10n }) // 3
 */
export function countDigits({
    base,
    value,
}: {
    base: bigint;
    value: bigint;
}): number {
    let digits = 1;
    for (let rest = value / base; rest > 0n; rest /= base) digits += 1;

    return digits;
}

/**
 * Writes `value` as a text of `length` characters that looks unrelated to the
 * texts of the numbers next to it.
 *
 * Every step is one-to-one on the numbers of `length` digits, so two numbers
 * never share a text. It hides an order; it is not encryption.
 *
 * @example
 * writeNumericId({ value: 0n, length: 1, characters: ["a", "b"] }).length // 1
 */
export function writeNumericId({
    characters,
    length,
    value,
}: {
    characters: string[];
    length: number;
    value: bigint;
}): string {
    const base = BigInt(characters.length);
    const size = base ** BigInt(length);
    const { multiplier, increment } = readScramble({ base, size });
    let scrambled = value;
    for (let round = 0; round < rounds; round += 1) {
        scrambled = (scrambled * multiplier + increment) % size;
        scrambled = reverseDigits({ value: scrambled, base, length });
    }

    let text = "";
    for (let index = 0; index < length; index += 1) {
        text = characters[Number(scrambled % base)] + text;
        scrambled /= base;
    }

    return text;
}

/**
 * Reads the number back from a text of {@link writeNumericId}, or `undefined`
 * when a character is not in the alphabet.
 *
 * @example
 * readNumericId({ text: "?", characters: ["a", "b"] }) // undefined
 */
export function readNumericId({
    characters,
    text,
}: {
    characters: string[];
    text: string;
}): bigint | undefined {
    const base = BigInt(characters.length);
    const digits = new Map(
        characters.map((character, index) => [character, BigInt(index)]),
    );
    let value = 0n;
    let length = 0;
    for (const character of text) {
        const digit = digits.get(character);
        if (digit === undefined) return undefined;

        value = value * base + digit;
        length += 1;
    }

    const size = base ** BigInt(length);
    const { multiplier, increment } = readScramble({ base, size });
    const inverse = invert({ value: multiplier, modulus: size });
    for (let round = 0; round < rounds; round += 1) {
        value = reverseDigits({ value, base, length });
        value = ((value - increment + size) * inverse) % size;
    }

    return value;
}

/** The multiplier and increment for numbers below `size`. */
function readScramble({ base, size }: { base: bigint; size: bigint }): {
    multiplier: bigint;
    increment: bigint;
} {
    // Near 0.618 of the range, which spreads neighbours far apart.
    let multiplier = (size * 618_033_988_749n) / 1_000_000_000_000n;
    // It can be undone only when it shares no factor with the base.
    while (greatestCommonDivisor(multiplier, base) !== 1n) multiplier += 1n;

    return { multiplier, increment: (size * 7n) / 11n };
}

/** Reads the `length` digits of `value` from the other end. */
function reverseDigits({
    base,
    length,
    value,
}: {
    base: bigint;
    length: number;
    value: bigint;
}): bigint {
    let rest = value;
    let reversed = 0n;
    for (let index = 0; index < length; index += 1) {
        reversed = reversed * base + (rest % base);
        rest /= base;
    }

    return reversed;
}

/** The number that undoes a multiplication by `value`, modulo `modulus`. */
function invert({
    modulus,
    value,
}: {
    modulus: bigint;
    value: bigint;
}): bigint {
    let [remainder, next] = [modulus, value % modulus];
    let [factor, nextFactor] = [0n, 1n];
    while (next !== 0n) {
        const quotient = remainder / next;
        [remainder, next] = [next, remainder - quotient * next];
        [factor, nextFactor] = [nextFactor, factor - quotient * nextFactor];
    }

    return factor < 0n ? factor + modulus : factor;
}

/** Euclid's greatest common divisor. */
function greatestCommonDivisor(first: bigint, second: bigint): bigint {
    let [left, right] = [first, second];
    while (right !== 0n) [left, right] = [right, left % right];

    return left;
}
