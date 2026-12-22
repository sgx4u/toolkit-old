import type { GetOrderKeyBetweenArgumentsType } from "./get-order-key-between.type.js";

/** Digits in code-unit order, so a key compares with `<` the same way it sorts. */
const digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/** The integer that sits below every key; it is not itself a key. Written out, because a call here would stay in every import. */
const smallestInteger = "A00000000000000000000000000";

/**
 * Returns a key that sorts strictly between two keys by plain code-unit order.
 *
 * Compare keys with `<`, not with a language collation: a database column that
 * stores them needs a binary (`"C"`) collation. Two people who insert at the
 * same place at once get the same key. A missing `before` means the start of
 * the list, a missing `after` the end, and neither gives a first key. Keys use
 * `0-9A-Za-z` only. Repeated appending or prepending grows the key slowly,
 * because the integer part changes length instead of adding a digit on every
 * step. A key can always be inserted between any two results.
 *
 * @throws {@link RangeError} When `before` or `after` is not a key this function made, or when `before` is greater than or equal to `after`.
 * @example
 * getOrderKeyBetween({}) // "a0"
 * getOrderKeyBetween({ before: "a0" }) // "a1"
 * getOrderKeyBetween({ after: "a0" }) // "Zz"
 * getOrderKeyBetween({ before: "a0", after: "a1" }) // "a0V"
 * @see {@link sortBy} Sorts items; order keys compare as plain strings.
 */
export function getOrderKeyBetween({
    before,
    after,
}: GetOrderKeyBetweenArgumentsType = {}): string {
    if (before !== undefined) assertOrderKey("before", before);
    if (after !== undefined) assertOrderKey("after", after);
    if (before !== undefined && after !== undefined && before >= after) {
        throw new RangeError(
            `getOrderKeyBetween: before must be less than after, received ${before}`,
        );
    }

    if (before === undefined) {
        if (after === undefined) return `a${digits[0]}`;

        const integerAfter = getIntegerPart(after);
        const fractionAfter = after.slice(integerAfter.length);
        if (integerAfter === smallestInteger) {
            return integerAfter + midpoint("", fractionAfter);
        }
        if (integerAfter < after) return integerAfter;

        const previousInteger = decrementInteger(integerAfter) as string;

        return previousInteger === smallestInteger
            ? smallestInteger + midpoint("", undefined)
            : previousInteger;
    }

    if (after === undefined) {
        const integerBefore = getIntegerPart(before);
        const fractionBefore = before.slice(integerBefore.length);
        const nextInteger = incrementInteger(integerBefore);
        if (nextInteger === undefined) {
            return integerBefore + midpoint(fractionBefore, undefined);
        }

        return nextInteger;
    }

    const integerBefore = getIntegerPart(before);
    const integerAfter = getIntegerPart(after);
    if (integerBefore === integerAfter) {
        return (
            integerBefore +
            midpoint(
                before.slice(integerBefore.length),
                after.slice(integerAfter.length),
            )
        );
    }

    const nextInteger = incrementInteger(integerBefore);
    if (nextInteger !== undefined && nextInteger < after) return nextInteger;

    return (
        integerBefore + midpoint(before.slice(integerBefore.length), undefined)
    );
}

/**
 * Throws when `key` is not a key this function can make.
 *
 * @throws {@link RangeError} When `key` is not a usable order key.
 */
function assertOrderKey(name: "before" | "after", key: string): void {
    if (!isOrderKey(key)) {
        throw new RangeError(
            `getOrderKeyBetween: ${name} must be a key made by getOrderKeyBetween, received ${key}`,
        );
    }
}

/** The integer part of a key already known to be valid. */
function getIntegerPart(key: string): string {
    return key.slice(0, getIntegerLength(key[0] as string) as number);
}

/**
 * A fractional part strictly between `left` and `right`. `right` omitted means
 * no upper bound. Walks with an index so a long shared prefix does not recurse.
 */
function midpoint(left: string, right: string | undefined): string {
    let prefix = "";
    let start = 0;
    let openRight = right === undefined;
    const zero = digits[0] as string;

    while (true) {
        if (!openRight) {
            const bound = right as string;
            while (
                start < bound.length &&
                (left[start] ?? zero) === bound[start]
            ) {
                start += 1;
            }
            if (start > 0) {
                prefix += bound.slice(0, start);
                left = left.slice(start);
                right = bound.slice(start);
                start = 0;
                continue;
            }
        }

        const digitLeft =
            left.length > 0 ? digits.indexOf(left[0] as string) : 0;
        const digitRight = openRight
            ? digits.length
            : digits.indexOf((right as string)[0] as string);
        if (digitRight - digitLeft > 1) {
            const middle = Math.round(0.5 * (digitLeft + digitRight));

            return prefix + digits[middle];
        }
        if (!openRight && (right as string).length > 1) {
            return prefix + (right as string)[0];
        }

        prefix += digits[digitLeft];
        left = left.slice(1);
        openRight = true;
        right = undefined;
    }
}

/** The previous integer, or `undefined` when the integer part cannot shrink further. */
function decrementInteger(integer: string): string | undefined {
    const head = integer[0] as string;
    const digitsPart = integer.slice(1).split("");
    let borrow = true;
    for (let index = digitsPart.length - 1; borrow && index >= 0; index -= 1) {
        const next = digits.indexOf(digitsPart[index] as string) - 1;
        if (next === -1)
            digitsPart[index] = digits[digits.length - 1] as string;
        else {
            digitsPart[index] = digits[next] as string;
            borrow = false;
        }
    }
    if (!borrow) return head + digitsPart.join("");
    if (head === "a") return `Z${digits[digits.length - 1]}`;
    if (head === "A") return undefined;

    const previousHead = String.fromCharCode(head.charCodeAt(0) - 1);
    if (previousHead < "Z") {
        digitsPart.push(digits[digits.length - 1] as string);
    } else digitsPart.pop();

    return previousHead + digitsPart.join("");
}

/** The next integer, or `undefined` when the integer part cannot grow further. */
function incrementInteger(integer: string): string | undefined {
    const head = integer[0] as string;
    const digitsPart = integer.slice(1).split("");
    let carry = true;
    for (let index = digitsPart.length - 1; carry && index >= 0; index -= 1) {
        const next = digits.indexOf(digitsPart[index] as string) + 1;
        if (next === digits.length) digitsPart[index] = digits[0] as string;
        else {
            digitsPart[index] = digits[next] as string;
            carry = false;
        }
    }
    if (!carry) return head + digitsPart.join("");
    if (head === "Z") return `a${digits[0]}`;
    if (head === "z") return undefined;

    const nextHead = String.fromCharCode(head.charCodeAt(0) + 1);
    if (nextHead > "a") digitsPart.push(digits[0] as string);
    else digitsPart.pop();

    return nextHead + digitsPart.join("");
}

/** Whether `key` has the shape this function produces. */
function isOrderKey(key: string): boolean {
    if (key.length === 0 || key === smallestInteger) return false;
    for (let index = 0; index < key.length; index += 1) {
        if (digits.indexOf(key[index] as string) < 0) return false;
    }

    const integerLength = getIntegerLength(key[0] as string);
    if (integerLength === undefined || integerLength > key.length) return false;

    const fraction = key.slice(integerLength);

    return fraction.length === 0 || fraction[fraction.length - 1] !== digits[0];
}

/** Length of the integer part, from its first character. */
function getIntegerLength(head: string): number | undefined {
    if (head >= "a" && head <= "z") {
        return head.charCodeAt(0) - "a".charCodeAt(0) + 2;
    }
    if (head >= "A" && head <= "Z") {
        return "Z".charCodeAt(0) - head.charCodeAt(0) + 2;
    }

    return undefined;
}
