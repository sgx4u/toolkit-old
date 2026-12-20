import { readTextArguments } from "../utils/arguments.util.js";
import type {
    Base64PaddingType,
    IsBase64ArgumentsType,
} from "./is-base64.type.js";

/**
 * Reports whether the text is Base64.
 *
 * The call takes the text itself or one arguments object. The standard
 * alphabet is `A-Za-z0-9+/`. The URL-safe alphabet is `A-Za-z0-9-_`.
 * Whitespace is rejected. Empty text is the encoding of empty bytes, so it
 * is `true`. Padding that is present must fill the last block. Nothing
 * throws and no input is mutated.
 *
 * @example
 * isBase64("YQ==") // true
 * isBase64("YQ") // true
 * isBase64({ text: "YQ", padding: "required" }) // false
 * isBase64({ text: "YQ", urlSafe: true, padding: "none" }) // true
 * isBase64("$$$") // false
 * @see {@link isBase32} Checks Base32 text.
 * @see {@link isJwt} Checks a token whose parts are URL-safe Base64.
 * @see {@link isDataUri} Checks a data URL, whose payload may be Base64.
 */
export function isBase64(input: string | IsBase64ArgumentsType): boolean {
    const {
        text,
        urlSafe = false,
        padding = "optional",
    } = readTextArguments<IsBase64ArgumentsType>(input);

    return matchesBase64Text(text, urlSafe, padding);
}

/**
 * Whether `text` is Base64 for the selected alphabet and padding rule.
 */
function matchesBase64Text(
    text: string,
    urlSafe: boolean,
    padding: Base64PaddingType,
): boolean {
    if (text.length === 0) return true;

    let paddingIndex = -1;
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code === 61) {
            if (paddingIndex === -1) paddingIndex = index;
            continue;
        }
        if (paddingIndex !== -1) return false;
        if (!isBase64Code(code, urlSafe)) return false;
    }

    const padCount = paddingIndex === -1 ? 0 : text.length - paddingIndex;
    if (padCount > 2) return false;

    if (paddingIndex === -1) {
        if (text.length % 4 === 1) return false;

        return padding !== "required" || text.length % 4 === 0;
    }
    if (padding === "none") return false;

    return text.length % 4 === 0;
}

/** Whether `code` belongs to the selected Base64 alphabet. */
function isBase64Code(code: number, urlSafe: boolean): boolean {
    if (
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122) ||
        (code >= 48 && code <= 57)
    ) {
        return true;
    }
    if (urlSafe) return code === 45 || code === 95;

    return code === 43 || code === 47;
}
