import { isHttpToken } from "../utils/http-token.util.js";

/**
 * Reports whether the text is a media type of `type/subtype`.
 *
 * Both tokens use the HTTP token alphabet. Parameters, spaces and a
 * trailing slash give `false`. Empty text gives `false`. Nothing throws
 * and no input is mutated.
 *
 * @example
 * isMimeType("text/plain") // true
 * isMimeType("text") // false
 * @see {@link isDataUri} Checks a data URL, whose header may hold a media type.
 */
export function isMimeType(text: string): boolean {
    const slash = text.indexOf("/");
    if (slash <= 0 || slash !== text.lastIndexOf("/")) return false;
    if (slash === text.length - 1) return false;

    return (
        isHttpToken(text.slice(0, slash)) && isHttpToken(text.slice(slash + 1))
    );
}
