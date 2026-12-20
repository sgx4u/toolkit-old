/**
 * Reports whether `digits` satisfies the Luhn check.
 *
 * @example
 * passesLuhn("79927398713") // true
 */
export function passesLuhn(digits: string): boolean {
    let sum = 0;
    let alternate = false;
    for (let index = digits.length - 1; index >= 0; index -= 1) {
        let digit = digits.charCodeAt(index) - 48;
        if (alternate) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }

        sum += digit;
        alternate = !alternate;
    }

    return sum % 10 === 0;
}

/**
 * Reports whether `digits` satisfies the GTIN check used by EAN and ISBN-13.
 *
 * From the right, the digit beside the check digit has weight 3, then the
 * weights alternate. The check digit has weight 1.
 *
 * @example
 * passesGtin("4006381333931") // true
 */
export function passesGtin(digits: string): boolean {
    let sum = 0;
    const checkIndex = digits.length - 1;
    for (let index = 0; index < checkIndex; index += 1) {
        const distanceFromCheck = checkIndex - index;
        const weight = distanceFromCheck % 2 === 1 ? 3 : 1;
        sum += (digits.charCodeAt(index) - 48) * weight;
    }

    return (sum + (digits.charCodeAt(checkIndex) - 48)) % 10 === 0;
}

/**
 * ISO 7064 Mod 97-10 remainder used by IBAN.
 *
 * Uppercase letters expand to two digits, A = 10 through Z = 35. The walk
 * stays in integer range by reducing modulo 97 as it goes.
 *
 * @example
 * mod97("WEST12345698765432GB82") // 1
 */
export function mod97(text: string): number {
    let remainder = 0;
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code >= 65 && code <= 90) {
            const expanded = code - 55;
            remainder = (remainder * 10 + Math.trunc(expanded / 10)) % 97;
            remainder = (remainder * 10 + (expanded % 10)) % 97;
            continue;
        }

        remainder = (remainder * 10 + (code - 48)) % 97;
    }

    return remainder;
}

/**
 * Removes spaces and hyphens when every other character is an ASCII digit.
 * The result is `undefined` when none remain or another character is present.
 *
 * @example
 * digitsIgnoringSpaceAndHyphen("4242-4242") // "42424242"
 */
export function digitsIgnoringSpaceAndHyphen(text: string): string | undefined {
    let digits = "";
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code === 32 || code === 45) continue;
        if (code < 48 || code > 57) return undefined;

        digits += text.charAt(index);
    }

    return digits.length === 0 ? undefined : digits;
}

/**
 * Reports whether every character of `text` is an ASCII digit.
 *
 * @example
 * isAsciiDigits("012") // true
 */
export function isAsciiDigits(text: string): boolean {
    if (text.length === 0) return false;

    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code < 48 || code > 57) return false;
    }

    return true;
}
