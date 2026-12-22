import { cardIinRanges } from "../data/card-iin-ranges.data.js";
import { digitsIgnoringSpaceAndHyphen } from "../utils/checksum.util.js";
import type { CreditCardBrandType } from "./get-credit-card-brand.type.js";

/**
 * Names the brand of a payment-card number, including while it is typed.
 *
 * Spaces and hyphens are ignored, as `isCreditCard` ignores them. Any
 * other non-digit, empty text and a prefix that no known brand can own
 * give `undefined`. When several brands still match, the brand whose
 * completed prefix is strictly longer than every other match wins, so
 * `6011` is Discover rather than RuPay and `401178` is Elo rather than
 * Visa. A tie, such as `65` (Discover and RuPay) or `4` before an Elo
 * prefix is ruled out, gives `undefined`. The check does not test Luhn
 * or the full length; `isCreditCard` does that. Nothing throws and no
 * input is mutated.
 *
 * @returns The brand, or `undefined` when it is not yet unique.
 *
 * @example
 * getCreditCardBrand("4") // undefined
 * getCreditCardBrand("42") // "visa"
 * getCreditCardBrand("51") // "mastercard"
 * getCreditCardBrand("34") // "american-express"
 * getCreditCardBrand("65") // undefined
 * @see {@link isCreditCard} Checks Luhn and the issuer length rules.
 * @see {@link isCardSecurityCode} Checks a card security code for a brand.
 */
export function getCreditCardBrand(
    text: string,
): CreditCardBrandType | undefined {
    const digits = digitsIgnoringSpaceAndHyphen(text);
    if (digits === undefined) return undefined;

    const brands: CreditCardBrandType[] = [];
    const completedWidth: number[] = [];
    const possibleWidth: number[] = [];
    for (const range of cardIinRanges) {
        if (!digitsMatchRange(digits, range.start, range.end)) continue;

        const index = brands.indexOf(range.brand);
        const completed =
            digits.length >= range.start.length ? range.start.length : 0;
        if (index === -1) {
            brands.push(range.brand);
            completedWidth.push(completed);
            possibleWidth.push(range.start.length);
            continue;
        }

        if (completed > completedWidth[index]!) {
            completedWidth[index] = completed;
        }

        if (range.start.length > possibleWidth[index]!) {
            possibleWidth[index] = range.start.length;
        }
    }

    if (brands.length === 0) return undefined;
    if (brands.length === 1) return brands[0];

    let winner: CreditCardBrandType | undefined;
    let winnerWidth = 0;
    for (let index = 0; index < brands.length; index += 1) {
        const width = completedWidth[index]!;
        if (width === 0) continue;
        if (winner === undefined || width > winnerWidth) {
            winner = brands[index];
            winnerWidth = width;
        }
    }

    if (winner === undefined) return undefined;

    for (let index = 0; index < brands.length; index += 1) {
        if (brands[index] === winner) continue;
        if (possibleWidth[index]! >= winnerWidth) return undefined;
    }

    return winner;
}

/** Whether `digits` can still belong to the inclusive prefix range. */
function digitsMatchRange(digits: string, start: string, end: string): boolean {
    const width = start.length;
    if (digits.length < width) {
        return prefixRangeCanExtend(digits, start, end);
    }

    const head = digits.slice(0, width);
    return head >= start && head <= end;
}

/**
 * Whether some completion of `digits` falls in the prefix range
 * `start`–`end`.
 */
function prefixRangeCanExtend(
    digits: string,
    start: string,
    end: string,
): boolean {
    const paddedStart = digits + "0".repeat(start.length - digits.length);
    const paddedEnd = digits + "9".repeat(start.length - digits.length);
    return paddedStart <= end && paddedEnd >= start;
}
