/**
 * The scheme of an address in lowercase, or `undefined` for a relative one.
 * The address is read as a browser reads it: leading control characters and
 * spaces are skipped, and tabs and line breaks are removed.
 *
 * @example
 * readUrlScheme(" Java\tScript:alert(1)") // "javascript"
 * readUrlScheme("/a:b") // undefined
 */
export function readUrlScheme(url: string): string | undefined {
    let start = 0;
    while (start < url.length && url.charCodeAt(start) <= 0x20) start += 1;
    const text = url.slice(start).replaceAll(/[\t\n\r]/g, "");

    return /^([a-z][a-z0-9+.-]*):/i.exec(text)?.[1]?.toLowerCase();
}
