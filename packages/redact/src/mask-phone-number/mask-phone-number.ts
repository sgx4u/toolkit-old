import { splitGraphemes } from "@sgx4u/string-toolkit";
import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { readMaskGrapheme } from "../utils/mask.util.js";
import type { MaskPhoneNumberArgumentsType } from "./mask-phone-number.type.js";

/**
 * Masks the digits of a phone number and keeps separators in place.
 *
 * The call takes the bare text or one arguments object. Spaces, hyphens,
 * plus signs and brackets stay. Any other non-digit stays as it is. The
 * last `unmaskedEndLength` digits stay visible; a value with no more digits
 * than that is masked whole. A value with no digits returns `undefined`.
 * `NaN` and a negative length are `0`. Nothing throws
 * and no input is mutated.
 *
 * @example
 * maskPhoneNumber("+1 202-555-0147") // "+* ***-***-0147"
 * maskPhoneNumber("1234") // "****"
 * maskPhoneNumber("no digits") // undefined
 * maskPhoneNumber({ text: "555-0147", unmaskedEndLength: 2 }) // "***-**47"
 * @see {@link maskCreditCard} Masks the digits of a card number.
 * @see {@link maskString} Masks the middle of text.
 */
export function maskPhoneNumber(
    input: string | MaskPhoneNumberArgumentsType,
): string | undefined {
    const {
        text,
        maskCharacter,
        unmaskedEndLength = 4,
    } = readTextArguments<MaskPhoneNumberArgumentsType>(input);
    const mask = readMaskGrapheme(maskCharacter);
    const visibleCount = toCount(unmaskedEndLength);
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
