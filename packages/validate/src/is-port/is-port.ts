/**
 * Reports whether the text is a TCP or UDP port as a digit string.
 *
 * The integer is from 0 through 65535. `0` is accepted. A leading zero is
 * rejected, so `08` is `false`. Spaces and signs are rejected. Empty text
 * gives `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isPort("0") // true
 * isPort("65535") // true
 * isPort("65536") // false
 * isPort("08") // false
 * @see {@link isNumericString} Checks a more general ASCII number.
 * @see {@link isMacAddress} Checks a MAC address.
 */
export function isPort(text: string): boolean {
    if (text.length === 0 || text.length > 5) return false;
    if (text === "0") return true;
    if (text.charAt(0) === "0") return false;

    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code < 48 || code > 57) return false;
    }

    return Number(text) <= 65535;
}
