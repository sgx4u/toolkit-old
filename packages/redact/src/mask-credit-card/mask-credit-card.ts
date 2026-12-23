import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { maskDigits, readMaskGrapheme } from "../utils/mask.util.js";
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
    return maskDigits(text, mask, visibleCount);
}
