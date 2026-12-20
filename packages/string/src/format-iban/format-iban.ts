/**
 * Groups the letters and digits in the text into fours.
 *
 * Existing spaces and other non-alphanumeric characters are removed, then
 * the rest is uppercased. The checksum is not checked. A value with no
 * letters or digits gives `undefined`. Nothing throws and no input is
 * mutated.
 *
 * @example
 * formatIban("GB82WEST12345698765432") // "GB82 WEST 1234 5698 7654 32"
 * formatIban("gb82 west 1234 5698 7654 32") // "GB82 WEST 1234 5698 7654 32"
 * formatIban("") // undefined
 * @see {@link formatCreditCardNumber} Groups a card number as it is printed.
 */
export function formatIban(text: string): string | undefined {
    let compact = "";
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (isAsciiLetterOrDigit(character)) {
            compact += character;
        }
    }
    compact = compact.toUpperCase();
    if (compact.length === 0) return undefined;

    const groups: string[] = [];
    for (let index = 0; index < compact.length; index += 4) {
        groups.push(compact.slice(index, index + 4));
    }

    return groups.join(" ");
}

/** Whether `character` is an ASCII letter or digit. */
function isAsciiLetterOrDigit(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9")
    );
}
