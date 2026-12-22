import type { LinkHeaderEntryType } from "./parse-link-header.type.js";

/**
 * Reads an HTTP `Link` header (RFC 8288) as a list of links, in order.
 *
 * Each link is `{ url, rel, parameters }`. Parameter names are lowercased.
 * `rel` is a space-separated list, lowercased. The first of a repeated
 * parameter is kept. Quoted and unquoted values are both read, and a comma
 * inside quotes or inside `<` `>` does not split links. `title*` is decoded
 * per RFC 8187; a bad encoding keeps the raw value. A malformed link is
 * skipped and the rest of the header is still read. Unlike
 * `parse-link-header`, a link without `rel` is kept, and the result is a
 * list rather than a map keyed by relation. Empty text returns `[]`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * parseLinkHeader('<https://example.com/2>; rel="next"')
 * // [{ url: "https://example.com/2", rel: ["next"], parameters: {} }]
 * parseLinkHeader('<https://example.com/2>; rel="next"').find((link) => link.rel.includes("next"))?.url
 * // "https://example.com/2"
 * parseLinkHeader("none") // []
 * @see {@link parseAcceptLanguage} Reads an `Accept-Language` header.
 */
export function parseLinkHeader(header: string): LinkHeaderEntryType[] {
    const links: LinkHeaderEntryType[] = [];
    const lastClosingQuote = findLastClosingQuote(header);
    let index = 0;
    while (index < header.length) {
        index = skipLinkSpace(header, index);
        if (index >= header.length) break;
        if (header.charAt(index) === ",") {
            index += 1;
            continue;
        }

        const parsed = readLink(header, index, lastClosingQuote);
        if (parsed === undefined) {
            index = skipMalformedLink(header, index, lastClosingQuote);
            continue;
        }

        links.push(parsed.link);
        index = parsed.next;
    }

    return links;
}

/** One parsed link and the index after it. */
function readLink(
    header: string,
    start: number,
    lastClosingQuote: number,
): { link: LinkHeaderEntryType; next: number } | undefined {
    if (header.charAt(start) !== "<") return undefined;
    const close = findUriEnd(header, start + 1);
    if (close === -1) return undefined;

    const url = header.slice(start + 1, close);
    const rel: string[] = [];
    const parameters: Record<string, string> = Object.create(null) as Record<
        string,
        string
    >;
    let index = skipLinkSpace(header, close + 1);
    while (header.charAt(index) === ";") {
        index = skipLinkSpace(header, index + 1);
        const parameter = readParameter(header, index, lastClosingQuote);
        if (parameter === undefined) return undefined;
        index = skipLinkSpace(header, parameter.next);
        if (parameter.name === "rel") {
            if (rel.length === 0) {
                for (const value of splitRel(parameter.value)) rel.push(value);
            }
        } else if (parameters[parameter.name] === undefined) {
            parameters[parameter.name] = decodeExtendedValue(
                parameter.name,
                parameter.value,
            );
        }
    }

    if (
        index < header.length &&
        header.charAt(index) !== "," &&
        !isLinkSpace(header.charAt(index))
    ) {
        return undefined;
    }

    if (header.charAt(index) === ",") index += 1;

    return { link: { url, rel, parameters }, next: index };
}

/** Index of the `>` that closes a URI, or `-1` when a `<` or the end comes first. */
function findUriEnd(header: string, start: number): number {
    for (let index = start; index < header.length; index += 1) {
        const character = header.charAt(index);
        if (character === ">") return index;
        if (character === "<") return -1;
    }

    return -1;
}

/** Index of the last `"` that no `\` escapes, or `-1`. */
function findLastClosingQuote(header: string): number {
    let last = -1;
    let backslashes = 0;
    for (let index = 0; index < header.length; index += 1) {
        const character = header.charAt(index);
        if (character === '"' && backslashes % 2 === 0) last = index;
        backslashes = character === "\\" ? backslashes + 1 : 0;
    }

    return last;
}

/** One parameter name and value. */
function readParameter(
    header: string,
    start: number,
    lastClosingQuote: number,
): { name: string; value: string; next: number } | undefined {
    let index = start;
    while (index < header.length && isTokenCharacter(header.charAt(index))) {
        index += 1;
    }
    if (index === start) return undefined;
    const name = header.slice(start, index).toLowerCase();
    index = skipLinkSpace(header, index);
    if (header.charAt(index) !== "=") {
        return { name, value: "", next: index };
    }

    index = skipLinkSpace(header, index + 1);
    if (header.charAt(index) === '"') {
        const quoted = readQuoted(header, index, lastClosingQuote);
        if (quoted === undefined) return undefined;

        return { name, value: quoted.value, next: quoted.next };
    }

    const valueStart = index;
    while (
        index < header.length &&
        header.charAt(index) !== ";" &&
        header.charAt(index) !== "," &&
        !isLinkSpace(header.charAt(index))
    ) {
        index += 1;
    }

    return { name, value: header.slice(valueStart, index), next: index };
}

/** A quoted parameter value, with `\` escapes. */
function readQuoted(
    header: string,
    start: number,
    lastClosingQuote: number,
): { value: string; next: number } | undefined {
    // Without this, each unclosed quote would be read to the end again.
    if (start >= lastClosingQuote) return undefined;
    let value = "";
    let index = start + 1;
    while (index < header.length) {
        const character = header.charAt(index);
        if (character === '"') return { value, next: index + 1 };
        if (character === "\\" && index + 1 < header.length) {
            value += header.charAt(index + 1);
            index += 2;
            continue;
        }
        value += character;
        index += 1;
    }

    return undefined;
}

/** Splits a `rel` value on spaces and lowercases each token. */
function splitRel(value: string): string[] {
    const rel: string[] = [];
    let current = "";
    for (let index = 0; index <= value.length; index += 1) {
        const character = index < value.length ? value.charAt(index) : " ";
        if (character === " " || character === "\t") {
            if (current.length > 0) {
                rel.push(current.toLowerCase());
                current = "";
            }
            continue;
        }
        current += character;
    }

    return rel;
}

/**
 * Decodes an RFC 8187 `charset'language'value` when `name` ends with `*`
 * and the encoding is valid. Otherwise the raw value is kept.
 */
function decodeExtendedValue(name: string, value: string): string {
    if (!name.endsWith("*")) return value;
    const first = value.indexOf("'");
    if (first <= 0) return value;
    const second = value.indexOf("'", first + 1);
    if (second === -1) return value;

    const charset = value.slice(0, first).toLowerCase();
    const encoded = value.slice(second + 1);
    const bytes = decodePercentBytes(encoded);
    if (bytes === undefined) return value;

    try {
        return new TextDecoder(charset, { fatal: true }).decode(bytes);
    } catch {
        return value;
    }
}

/** Percent-decoded bytes, or `undefined` when the encoding is bad. */
function decodePercentBytes(encoded: string): Uint8Array | undefined {
    const bytes: number[] = [];
    for (let index = 0; index < encoded.length; index += 1) {
        const character = encoded.charAt(index);
        if (character === "%") {
            const hex = encoded.slice(index + 1, index + 3);
            if (hex.length < 2 || !isHex(hex)) return undefined;
            bytes.push(Number.parseInt(hex, 16));
            index += 2;
            continue;
        }
        const code = encoded.charCodeAt(index);
        if (code > 0x7f) return undefined;
        bytes.push(code);
    }

    return Uint8Array.from(bytes);
}

/** Whether `hex` is two hexadecimal digits. */
function isHex(hex: string): boolean {
    for (let index = 0; index < hex.length; index += 1) {
        const character = hex.charAt(index);
        const digit = character >= "0" && character <= "9";
        const lower = character >= "a" && character <= "f";
        const upper = character >= "A" && character <= "F";
        if (!digit && !lower && !upper) return false;
    }

    return true;
}

/**
 * Index after a malformed link, at the next comma outside a closed quote
 * and a closed `<` `>`. An unclosed quote or `<` is read as plain text, so
 * the links after it are still read.
 */
function skipMalformedLink(
    header: string,
    start: number,
    lastClosingQuote: number,
): number {
    let index = start;
    while (index < header.length) {
        const character = header.charAt(index);
        if (character === "<") {
            const close = findUriEnd(header, index + 1);
            index = close === -1 ? index + 1 : close + 1;
            continue;
        }
        if (character === '"') {
            const quoted = readQuoted(header, index, lastClosingQuote);
            index = quoted === undefined ? index + 1 : quoted.next;
            continue;
        }
        if (character === ",") return index + 1;
        index += 1;
    }

    return header.length;
}

/** Index of the next non-space. */
function skipLinkSpace(header: string, start: number): number {
    let index = start;
    while (index < header.length && isLinkSpace(header.charAt(index))) {
        index += 1;
    }

    return index;
}

/** Whether `character` is HTTP optional whitespace. */
function isLinkSpace(character: string): boolean {
    return character === " " || character === "\t";
}

/** Whether `character` may appear in a parameter name. */
function isTokenCharacter(character: string): boolean {
    const code = character.charCodeAt(0);
    if (code >= 48 && code <= 57) return true;
    if (code >= 65 && code <= 90) return true;
    if (code >= 97 && code <= 122) return true;

    return "!#$%&'*+-.^_`|~*".includes(character);
}
