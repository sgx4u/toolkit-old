import { readTextArguments } from "../utils/arguments.util.js";
import type {
    IsMacAddressArgumentsType,
    MacAddressFormatType,
} from "./is-mac-address.type.js";

/**
 * Reports whether the text is a 48-bit MAC address.
 *
 * The call takes the text itself or one arguments object. Colon, hyphen,
 * Cisco dot and bare hexadecimal forms are separate formats. `"any"`
 * accepts each of them and rejects a mix of separators. An EUI-64 address
 * is rejected. Empty text gives `false`. Nothing throws and no input is
 * mutated.
 *
 * @example
 * isMacAddress("aa:bb:cc:dd:ee:ff") // true
 * isMacAddress("aabb.ccdd.eeff") // true
 * isMacAddress("00:1a:2b:3c:4d:5e") // true
 * isMacAddress({ text: "aabbccddeeff", format: "bare" }) // true
 * isMacAddress("nope") // false
 * @see {@link isPort} Checks a TCP or UDP port.
 * @see {@link isHexadecimal} Checks hexadecimal digits of any length.
 */
export function isMacAddress(
    input: string | IsMacAddressArgumentsType,
): boolean {
    const { text, format = "any" } =
        readTextArguments<IsMacAddressArgumentsType>(input);

    return matchesMacAddress(text, format);
}

/** Whether `text` uses `format`. */
function matchesMacAddress(
    text: string,
    format: MacAddressFormatType,
): boolean {
    if (format === "any") {
        return (
            isGroupedMac(text, ":", 2, 6) ||
            isGroupedMac(text, "-", 2, 6) ||
            isGroupedMac(text, ".", 4, 3) ||
            isBareMac(text)
        );
    }
    if (format === "colon") return isGroupedMac(text, ":", 2, 6);
    if (format === "hyphen") return isGroupedMac(text, "-", 2, 6);
    if (format === "dot") return isGroupedMac(text, ".", 4, 3);
    if (format === "bare") return isBareMac(text);

    return false;
}

/** Whether `text` is `groupCount` hex groups of `groupSize` joined by `separator`. */
function isGroupedMac(
    text: string,
    separator: string,
    groupSize: number,
    groupCount: number,
): boolean {
    const expected =
        groupCount * groupSize + (groupCount - 1) * separator.length;
    if (text.length !== expected) return false;

    for (let group = 0; group < groupCount; group += 1) {
        const start = group * (groupSize + separator.length);
        if (!isHexGroup(text, start, groupSize)) return false;
        if (
            group < groupCount - 1 &&
            text.charAt(start + groupSize) !== separator
        ) {
            return false;
        }
    }

    return true;
}

/** Whether `text` is 12 hexadecimal digits. */
function isBareMac(text: string): boolean {
    return text.length === 12 && isHexGroup(text, 0, 12);
}

/** Whether `text` from `start` holds `length` hexadecimal digits. */
function isHexGroup(text: string, start: number, length: number): boolean {
    for (let index = 0; index < length; index += 1) {
        if (!isHexCode(text.charCodeAt(start + index))) return false;
    }

    return true;
}

/** Whether `code` is `0-9`, `A-F` or `a-f`. */
function isHexCode(code: number): boolean {
    return (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 70) ||
        (code >= 97 && code <= 102)
    );
}
