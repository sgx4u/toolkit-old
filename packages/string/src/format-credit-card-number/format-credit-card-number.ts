/**
 * Groups the digits in the text as the card prints them.
 *
 * Every character other than `0` to `9` is dropped. A 15-digit number that starts with `34` or `37`
 * is grouped 4-6-5, and a 14-digit number that starts with `30`, `36` or
 * `38` is grouped 4-6-4. Every other number is grouped in fours. A value
 * with no digits or more than 19 digits gives `undefined`. The check
 * digit is not verified. Nothing throws and no input is mutated.
 *
 * @example
 * formatCreditCardNumber("4242424242424242") // "4242 4242 4242 4242"
 * formatCreditCardNumber("378282246310005") // "3782 822463 10005"
 * formatCreditCardNumber("no") // undefined
 * @see {@link formatIban} Groups an IBAN into fours.
 */
export function formatCreditCardNumber(text: string): string | undefined {
    let digits = "";
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (character >= "0" && character <= "9") digits += character;
    }
    if (digits.length === 0 || digits.length > 19) return undefined;

    if (
        digits.length === 15 &&
        digits.charAt(0) === "3" &&
        (digits.charAt(1) === "4" || digits.charAt(1) === "7")
    ) {
        return groupsOf({ text: digits, sizes: [4, 6, 5] });
    }

    if (
        digits.length === 14 &&
        digits.charAt(0) === "3" &&
        (digits.charAt(1) === "0" ||
            digits.charAt(1) === "6" ||
            digits.charAt(1) === "8")
    ) {
        return groupsOf({ text: digits, sizes: [4, 6, 4] });
    }

    return groupsOf({ text: digits, sizes: [4, 4, 4, 4, 4] });
}

/** Splits `text` into groups of the given sizes and joins them with spaces. */
function groupsOf({
    text,
    sizes,
}: {
    text: string;
    sizes: readonly number[];
}): string {
    const groups: string[] = [];
    let index = 0;
    for (const size of sizes) {
        if (index >= text.length) break;

        groups.push(text.slice(index, index + size));
        index += size;
    }

    return groups.join(" ");
}
