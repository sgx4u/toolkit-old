const standardAlphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const urlAlphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/**
 * Encodes bytes as Base64.
 *
 * @example
 * encodeBase64Bytes({ bytes: new Uint8Array([104, 105]), urlSafe: false }) // "aGk="
 */
export function encodeBase64Bytes({
    bytes,
    urlSafe,
}: {
    bytes: Uint8Array;
    urlSafe: boolean;
}): string {
    const alphabet = urlSafe ? urlAlphabet : standardAlphabet;
    let encoded = "";
    for (let index = 0; index < bytes.length; index += 3) {
        const first = bytes[index] as number;
        const second = bytes[index + 1];
        const third = bytes[index + 2];
        const packed = (first << 16) | ((second ?? 0) << 8) | (third ?? 0);
        encoded += alphabet[(packed >> 18) & 63];
        encoded += alphabet[(packed >> 12) & 63];
        if (second === undefined) {
            encoded += urlSafe ? "" : "==";
        } else if (third === undefined) {
            encoded += alphabet[(packed >> 6) & 63];
            encoded += urlSafe ? "" : "=";
        } else {
            encoded += alphabet[(packed >> 6) & 63];
            encoded += alphabet[packed & 63];
        }
    }

    return encoded;
}

/**
 * Decodes standard or URL-safe Base64 into bytes.
 *
 * Padding is optional for the standard alphabet. A bad alphabet or a bad
 * padding length gives `undefined`. Leftover bits are ignored, as `atob`
 * does.
 *
 * @example
 * decodeBase64Bytes({ text: "aGk=", urlSafe: false }) // Uint8Array of "hi"
 */
export function decodeBase64Bytes({
    text,
    urlSafe,
}: {
    text: string;
    urlSafe: boolean;
}): Uint8Array | undefined {
    const alphabet = urlSafe ? urlAlphabet : standardAlphabet;
    if (urlSafe && hasAny(text, "+/=")) return undefined;

    const cleaned = urlSafe ? text : stripTrailingEquals(text);
    if (!isAlphabet(cleaned, urlSafe)) return undefined;
    if ((urlSafe ? cleaned.length : text.length) % 4 === 1) return undefined;
    if (!urlSafe && text.includes("=")) {
        const expectedPadding = (4 - (cleaned.length % 4)) % 4;
        if (text.length - cleaned.length !== expectedPadding) return undefined;
    }

    const digits: number[] = [];
    for (let index = 0; index < cleaned.length; index += 1) {
        digits.push(alphabet.indexOf(cleaned.charAt(index)));
    }

    const output: number[] = [];
    for (let index = 0; index < digits.length; index += 4) {
        const first = digits[index] as number;
        const second = digits[index + 1];
        const third = digits[index + 2];
        const fourth = digits[index + 3];
        if (second === undefined) return undefined;

        output.push((first << 2) | (second >> 4));
        if (third !== undefined) {
            output.push(((second & 15) << 4) | (third >> 2));
        }

        if (third !== undefined && fourth !== undefined) {
            output.push(((third & 3) << 6) | fourth);
        }
    }

    return Uint8Array.from(output);
}

/**
 * Encodes `text` as lowercase hexadecimal UTF-8.
 *
 * @example
 * encodeHexText("A") // "41"
 */
export function encodeHexText(text: string): string {
    const bytes = encodeUtf8(text);
    let encoded = "";
    for (const byte of bytes) {
        encoded += byte.toString(16).padStart(2, "0");
    }

    return encoded;
}

/**
 * Decodes lowercase or uppercase hexadecimal into UTF-8 text.
 *
 * @example
 * decodeHexText("41") // "A"
 */
export function decodeHexText(text: string): string | undefined {
    if (text.length % 2 !== 0) return undefined;

    const bytes = new Uint8Array(text.length / 2);
    for (let index = 0; index < bytes.length; index += 1) {
        const high = hexValue(text.charCodeAt(index * 2));
        const low = hexValue(text.charCodeAt(index * 2 + 1));
        if (high === undefined || low === undefined) return undefined;

        bytes[index] = (high << 4) | low;
    }

    return decodeUtf8(bytes);
}

/**
 * Encodes `text` as UTF-8 bytes.
 *
 * @example
 * encodeUtf8("A").length // 1
 */
export function encodeUtf8(text: string): Uint8Array {
    return new TextEncoder().encode(text);
}

/**
 * Decodes UTF-8 bytes. A byte order mark is text, so it is kept.
 *
 * @example
 * decodeUtf8(new Uint8Array([65])) // "A"
 */
export function decodeUtf8(bytes: Uint8Array): string | undefined {
    try {
        return new TextDecoder("utf-8", {
            fatal: true,
            ignoreBOM: true,
        }).decode(bytes);
    } catch {
        return undefined;
    }
}

/** Drops `=` characters from the end of `text`. */
function stripTrailingEquals(text: string): string {
    let end = text.length;
    while (end > 0 && text.charAt(end - 1) === "=") {
        end -= 1;
    }

    return text.slice(0, end);
}

/** Whether every character of `text` is in the chosen Base64 alphabet. */
function isAlphabet(text: string, urlSafe: boolean): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (urlSafe) {
            if (!isUrlSafeDigit(character)) return false;
        } else if (!isStandardDigit(character)) {
            return false;
        }
    }

    return true;
}

/** Whether `character` is a standard Base64 digit. */
function isStandardDigit(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9") ||
        character === "+" ||
        character === "/"
    );
}

/** Whether `character` is a URL-safe Base64 digit. */
function isUrlSafeDigit(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9") ||
        character === "-" ||
        character === "_"
    );
}

/** Whether `text` contains any character of `needles`. */
function hasAny(text: string, needles: string): boolean {
    for (let index = 0; index < needles.length; index += 1) {
        if (text.includes(needles.charAt(index))) return true;
    }

    return false;
}

/**
 * Reports whether every character of `text` is a hexadecimal digit.
 *
 * An empty string is not hexadecimal. The check is case-insensitive and
 * does not accept a `0x` prefix.
 *
 * @example
 * isHexText("deadBEEF") // true
 * isHexText("") // false
 */
export function isHexText(text: string): boolean {
    if (text.length === 0) return false;

    for (let index = 0; index < text.length; index += 1) {
        if (hexValue(text.charCodeAt(index)) === undefined) return false;
    }

    return true;
}

/**
 * Reports whether `text` is exactly `length` hexadecimal digits.
 *
 * @example
 * isHexTextOfLength("aa", 2) // true
 */
export function isHexTextOfLength(text: string, length: number): boolean {
    return text.length === length && isHexText(text);
}

/** The value of one hex digit, or `undefined` when it is not hex. */
function hexValue(code: number): number | undefined {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 70) return code - 55;
    if (code >= 97 && code <= 102) return code - 87;

    return undefined;
}
