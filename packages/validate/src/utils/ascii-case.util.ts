/**
 * Upper-cases `a` through `z` and leaves every other character as it is.
 *
 * `toUpperCase` also turns `ſ` into `S` and `ı` into `I`, so a code checked
 * after it would accept letters that are not in the code.
 *
 * @example
 * toAsciiUpperCase("gb82") // "GB82"
 */
export function toAsciiUpperCase(text: string): string {
    let result = "";
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        result +=
            code >= 97 && code <= 122
                ? String.fromCharCode(code - 32)
                : text.charAt(index);
    }

    return result;
}

/**
 * Lower-cases `A` through `Z` and leaves every other character as it is.
 *
 * `toLowerCase` also turns the Kelvin sign into `k`, so a text checked after
 * it would accept letters that are not in the list.
 *
 * @example
 * toAsciiLowerCase("COM") // "com"
 */
export function toAsciiLowerCase(text: string): string {
    return text.replace(/[A-Z]+/g, (letters) => letters.toLowerCase());
}
