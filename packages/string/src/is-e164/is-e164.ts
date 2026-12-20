/**
 * Reports whether text has an E.164 telephone-number shape.
 *
 * An optional leading `+` is followed by 8 to 15 digits, and the first digit
 * is not zero. Spaces and punctuation are rejected. The check is the shape
 * only: it does not look up a country plan. Empty text, emoji and other
 * non-digit text give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isE164("+14155552671") // true
 * isE164("14155552671") // true
 * isE164("+1 415 555 2671") // false
 * isE164("01234567") // false
 */
export function isE164(text: string): boolean {
    const digits = text.startsWith("+") ? text.slice(1) : text;
    if (digits.length < 8 || digits.length > 15) return false;

    const first = digits.charCodeAt(0);
    if (first < 49 || first > 57) return false;

    for (let index = 1; index < digits.length; index += 1) {
        const code = digits.charCodeAt(index);
        if (code < 48 || code > 57) return false;
    }

    return true;
}
