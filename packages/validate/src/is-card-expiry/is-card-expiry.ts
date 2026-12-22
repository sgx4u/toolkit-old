import { readTextArguments } from "../utils/arguments.util.js";
import type { IsCardExpiryArgumentsType } from "./is-card-expiry.type.js";

/**
 * Reports whether text is a card expiry date that has not passed.
 *
 * The call takes the text itself or one arguments object. The accepted
 * forms are `MM/YY`, `MM/YYYY`, `M/YY` and `M/YYYY`, with optional spaces around
 * `/`, or with `-` instead of `/`. Compact `MMYY` and every other shape
 * give `false`. A two-digit year means 20YY. The card is valid through
 * the last day of its month, compared with the year and month of `now`
 * in local time. A year more than 20 years after `now`'s year gives
 * `false`, the limit major processors use. Empty text and an invalid
 * `now` give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isCardExpiry({ text: "12/28", now: new Date(2026, 11, 22) }) // true
 * isCardExpiry({ text: "1/28", now: new Date(2026, 11, 22) }) // true
 * isCardExpiry({ text: "12 / 2028", now: new Date(2026, 11, 22) }) // true
 * isCardExpiry({ text: "11-26", now: new Date(2026, 11, 22) }) // false
 * isCardExpiry("13/28") // false
 * @see {@link isCreditCard} Checks the card number, not the expiry.
 * @see {@link isCardSecurityCode} Checks a card security code.
 */
export function isCardExpiry(
    input: string | IsCardExpiryArgumentsType,
): boolean {
    const { text, now } = readTextArguments<IsCardExpiryArgumentsType>(input);
    const parsed = parseCardExpiry(text);
    if (parsed === undefined) return false;

    const clock = now ?? new Date();
    if (Number.isNaN(clock.getTime())) return false;

    const nowYear = clock.getFullYear();
    const nowMonth = clock.getMonth() + 1;
    if (parsed.year > nowYear + 20) return false;
    if (parsed.year < nowYear) return false;
    if (parsed.year === nowYear && parsed.month < nowMonth) return false;

    return true;
}

/** Reads month and year from an accepted expiry form. */
function parseCardExpiry(
    text: string,
): { month: number; year: number } | undefined {
    let index = 0;
    const monthStart = index;
    while (index < text.length && isAsciiDigit(text.charCodeAt(index))) {
        index += 1;
    }

    const monthDigits = index - monthStart;
    if (monthDigits < 1 || monthDigits > 2) return undefined;

    const month = Number(text.slice(monthStart, index));
    if (month < 1 || month > 12) return undefined;

    while (index < text.length && text.charCodeAt(index) === 32) {
        index += 1;
    }
    if (index >= text.length) return undefined;

    const separator = text.charCodeAt(index);
    if (separator !== 47 && separator !== 45) return undefined;
    index += 1;

    while (index < text.length && text.charCodeAt(index) === 32) {
        index += 1;
    }

    const yearStart = index;
    while (index < text.length && isAsciiDigit(text.charCodeAt(index))) {
        index += 1;
    }
    if (index !== text.length) return undefined;

    const yearDigits = index - yearStart;
    if (yearDigits !== 2 && yearDigits !== 4) return undefined;

    const yearValue = Number(text.slice(yearStart, index));
    const year = yearDigits === 2 ? 2000 + yearValue : yearValue;

    return { month, year };
}

/** Whether `code` is `0-9`. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}
