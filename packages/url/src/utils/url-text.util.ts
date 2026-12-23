/** A base for reading a relative reference. The host is never written out. */
export const placeholderOrigin = "http://placeholder.invalid";

/**
 * A URL as a browser reads its text: tabs and line breaks removed, and
 * control characters and spaces cut from both ends.
 *
 * @example
 * cleanUrlText(" java\nscript:alert(1) ") // "javascript:alert(1)"
 */
export function cleanUrlText(text: string): string {
    const joined = text.replaceAll(/[\t\n\r]/g, "");
    let start = 0;
    let end = joined.length;
    while (start < end && joined.charCodeAt(start) <= 0x20) start += 1;
    while (end > start && joined.charCodeAt(end - 1) <= 0x20) end -= 1;

    return joined.slice(start, end);
}

/**
 * `new URL` that gives `undefined` for text the platform rejects.
 *
 * @example
 * readUrl("http://[") // undefined
 */
export function readUrl(text: string, base?: string): URL | undefined {
    try {
        return new URL(text, base);
    } catch {
        return undefined;
    }
}

/**
 * Cuts a URL into the text before the query, the query without `?` and the
 * fragment without `#`. A part that is not there is `undefined`.
 *
 * @example
 * splitUrl("/a?b=1#c") // { path: "/a", query: "b=1", hash: "c" }
 */
export function splitUrl(url: string): {
    path: string;
    query: string | undefined;
    hash: string | undefined;
} {
    const hashStart = url.indexOf("#");
    const rest = hashStart === -1 ? url : url.slice(0, hashStart);
    const queryStart = rest.indexOf("?");

    return {
        path: queryStart === -1 ? rest : rest.slice(0, queryStart),
        query: queryStart === -1 ? undefined : rest.slice(queryStart + 1),
        hash: hashStart === -1 ? undefined : url.slice(hashStart + 1),
    };
}

/**
 * Whether the text starts with a host and a port, such as `localhost:3000`,
 * which the URL standard would read as the scheme `localhost`.
 *
 * `tel:`, `sms:`, `fax:`, `callto:`, `sip:` and `sips:` before a number stay
 * schemes.
 *
 * @example
 * isHostWithPort("localhost:3000/a") // true
 * isHostWithPort("tel:5551234") // false
 */
export function isHostWithPort(text: string): boolean {
    const match = /^([^/?#:@\\]+):(\d{1,5})(?=$|[/?#\\])/.exec(text);
    if (match === null || Number(match[2]) > 65_535) return false;

    return !["tel", "sms", "fax", "callto", "sip", "sips"].includes(
        match[1]!.toLowerCase(),
    );
}
