import { splitGraphemes } from "@sgx4u/string-toolkit";
import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { readMaskGrapheme } from "../utils/mask.util.js";
import type { MaskCreditCardArgumentsType } from "./mask-credit-card.type.js";

/**
 * Masks the digits of a card number and keeps separators in place.
 *
 * The call takes the bare text or one arguments object. Spaces and hyphens
 * stay. Any other non-digit stays as it is. The last `unmaskedEndLength`
 * digits stay visible; a value with no more digits than that is masked
 * whole. A value with no digits returns `undefined`. `NaN` and a negative
 * length are `0`. Nothing throws and no input is mutated.
 *
 * @example
 * maskCreditCard("4111 1111 1111 1111") // "**** **** **** 1111"
 * maskCreditCard("4242 4242 4242 4242") // "**** **** **** 4242"
 * maskCreditCard("4111") // "****"
 * maskCreditCard("no digits") // undefined
 * @see {@link maskString} Masks the middle of text.
 * @see {@link maskEmail} Masks the local part of an email address.
 * @see {@link maskPhoneNumber} Masks the digits of a phone number.
 */
export function maskCreditCard(
    input: string | MaskCreditCardArgumentsType,
): string | undefined {
    const {
        text,
        maskCharacter,
        unmaskedEndLength = 4,
    } = readTextArguments<MaskCreditCardArgumentsType>(input);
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
