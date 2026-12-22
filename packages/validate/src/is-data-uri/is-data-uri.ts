import { isBase64 } from "../is-base64/is-base64.js";
import { isMimeType } from "../is-mime-type/is-mime-type.js";
import { isHttpToken } from "../utils/http-token.util.js";

/**
 * Reports whether the text is a `data:` URL.
 *
 * The `data:` prefix is case-insensitive. The media type is optional.
 * Parameters use `name=value` or a quoted value, and a quoted value may
 * hold `;` and `,`. `;base64`, when present, is the last parameter and
 * the payload must pass `isBase64`, so it is standard Base64 padded to a
 * multiple of four characters. The payload may be empty. Nothing throws and no input is mutated.
 *
 * @example
 * isDataUri("data:text/plain,hi") // true
 * isDataUri("data:text/plain;base64,SGVsbG8=") // true
 * isDataUri("data:,") // true
 * isDataUri("https://x") // false
 * @see {@link isMimeType} Checks the media type a data URL may name.
 * @see {@link isBase64} Checks the payload of a Base64 data URL.
 */
export function isDataUri(text: string): boolean {
    if (text.length < 5 || text.slice(0, 5).toLowerCase() !== "data:") {
        return false;
    }

    let index = 5;
    while (
        index < text.length &&
        text.charAt(index) !== ";" &&
        text.charAt(index) !== ","
    ) {
        index += 1;
    }
    if (index >= text.length) return false;

    const mediaType = text.slice(5, index);
    if (mediaType.length > 0 && !isMimeType(mediaType)) return false;

    while (text.charAt(index) === ";") {
        if (text.slice(index, index + 8).toLowerCase() === ";base64,") {
            return isBase64(text.slice(index + 8));
        }

        const next = readParameter(text, index);
        if (next === undefined) return false;
        index = next;
    }

    return text.charAt(index) === ",";
}

/**
 * Reads one `;name=value` parameter starting at `index`. The result is the
 * index after the parameter, or `undefined` when it does not match.
 */
function readParameter(text: string, index: number): number | undefined {
    let cursor = index + 1;
    const nameStart = cursor;
    while (cursor < text.length && isHttpTokenChar(text.charAt(cursor))) {
        cursor += 1;
    }
    if (!isHttpToken(text.slice(nameStart, cursor))) return undefined;
    if (text.charAt(cursor) !== "=") return undefined;
    cursor += 1;

    if (text.charAt(cursor) === '"') {
        cursor += 1;
        while (cursor < text.length && text.charAt(cursor) !== '"') {
            cursor += 1;
        }
        if (text.charAt(cursor) !== '"') return undefined;

        return cursor + 1;
    }

    const valueStart = cursor;
    while (cursor < text.length && isHttpTokenChar(text.charAt(cursor))) {
        cursor += 1;
    }
    if (!isHttpToken(text.slice(valueStart, cursor))) return undefined;

    return cursor;
}

/** Whether `character` is one HTTP token character. */
function isHttpTokenChar(character: string): boolean {
    return isHttpToken(character);
}
