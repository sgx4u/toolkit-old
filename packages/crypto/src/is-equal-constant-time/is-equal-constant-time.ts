import { toBytes } from "../utils/bytes.util.js";
import type { IsEqualConstantTimeArgumentsType } from "./is-equal-constant-time.type.js";

/**
 * Compares two texts or byte arrays in a time that does not show where they
 * differ.
 *
 * Use it in place of `===` for an API key, a token or a signature. Two texts
 * are equal when they are the same string. A text and bytes are compared as
 * UTF-8. The time grows with the length of `value`; it can show that the
 * lengths differ, so compare two hashes when the length is secret too.
 *
 * @example
 * isEqualConstantTime({ value: "key-1", expected: "key-1" }) // true
 * isEqualConstantTime({ value: "key-1", expected: "key-2" }) // false
 * @see {@link verifyHmac} Checks a signature.
 */
export function isEqualConstantTime({
    value,
    expected,
}: IsEqualConstantTimeArgumentsType): boolean {
    const isText = typeof value === "string" && typeof expected === "string";
    const left = isText ? toCodeUnits(value) : toBytes(value);
    const right = isText ? toCodeUnits(expected) : toBytes(expected);

    let difference = left.length ^ right.length;
    for (let index = 0; index < left.length; index += 1) {
        difference |= left[index]! ^ right[index % right.length]!;
    }

    return difference === 0;
}

/**
 * Gives the UTF-16 code units of a text. UTF-8 would write every lone
 * surrogate as the same bytes and call unlike texts equal.
 */
function toCodeUnits(text: string): Uint16Array {
    const units = new Uint16Array(text.length);
    for (let index = 0; index < text.length; index += 1) {
        units[index] = text.charCodeAt(index);
    }

    return units;
}
