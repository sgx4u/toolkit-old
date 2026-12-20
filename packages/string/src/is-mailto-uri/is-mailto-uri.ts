import { isEmail } from "../is-email/is-email.js";

/**
 * Reports whether text is a `mailto:` URL with an address-shaped path.
 *
 * One address, or several addresses separated by commas, must pass the same
 * practical rules as `isEmail`. Percent-encoding in the path is decoded
 * first. A query or fragment may follow the addresses and is not inspected.
 * A missing scheme, a malformed percent escape, empty text and any other
 * shape give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isMailtoUri("mailto:ada@example.com") // true
 * isMailtoUri("mailto:a@b.co,c@d.org") // true
 * isMailtoUri("ada@example.com") // false
 * @see {@link isEmail} Checks one address with the same practical rules.
 * @see {@link isUrl} Checks a complete URL.
 */
export function isMailtoUri(text: string): boolean {
    if (text.length < 7) return false;
    if (text.slice(0, 7).toLowerCase() !== "mailto:") return false;

    const rest = text.slice(7);
    const queryIndex = rest.indexOf("?");
    const fragmentIndex = rest.indexOf("#");
    const stop = firstStop(queryIndex, fragmentIndex);
    const path = stop === -1 ? rest : rest.slice(0, stop);
    if (path.length === 0) return false;

    let decoded: string;
    try {
        decoded = decodeURIComponent(path);
    } catch {
        return false;
    }

    const addresses = decoded.split(",");
    return addresses.every((address) => isEmail(address));
}

/** The first of two indexes that is not `-1`, or `-1` when both are. */
function firstStop(first: number, second: number): number {
    if (first === -1) return second;
    if (second === -1) return first;

    return Math.min(first, second);
}
