import { matchesUrl } from "../utils/url.util.js";

const defaultUrlOptions = {
    protocols: ["http", "https"],
    requireProtocol: true,
    requireTopLevelDomain: true,
    allowLocalhost: false,
    allowCredentials: false,
    allowIp: false,
};

/**
 * Finds URLs in the text.
 *
 * Each result uses the default URL rules: `http` or `https`, a protocol,
 * a top-level domain, and no localhost, IP host or credentials. A URL
 * ends at whitespace, a control, a hidden character such as a zero-width
 * space, a backslash, an angle bracket, a double quote or a backtick, and
 * at a comma or semicolon that another URL follows. The zero-width joiner
 * and non-joiner do not end it, because some scripts write them inside
 * words. Sentence punctuation and unmatched
 * closing brackets are left off the end. Matches are returned in order.
 * An input with no URL returns `[]`. Nothing throws and no input is
 * mutated.
 *
 * @example
 * extractUrls("See https://example.com/docs.") // ["https://example.com/docs"]
 * extractUrls("see https://example.com.") // ["https://example.com"]
 * extractUrls("none") // []
 * @see {@link extractEmails} Finds email addresses.
 * @see {@link extractHashtags} Finds hashtags.
 * @see {@link extractMentions} Finds `@` mentions.
 * @see {@link isUrl} Checks one URL with the same default rules.
 */
export function extractUrls(text: string): string[] {
    const results: string[] = [];
    let from = 0;
    while (from < text.length) {
        const candidate = readUrlCandidate({ text, from });
        if (candidate === undefined) break;

        if (isDefaultUrl(candidate.url)) results.push(candidate.url);

        from = Math.max(candidate.nextIndex, from + 1);
    }

    return results;
}

/**
 * Whether `text` is a complete `http` or `https` URL with the default rules
 * of `isUrl`.
 */
function isDefaultUrl(text: string): boolean {
    return matchesUrl({ text, ...defaultUrlOptions });
}

/** The next `http` or `https` URL that starts at or after `from`. */
function readUrlCandidate({
    text,
    from,
}: {
    text: string;
    from: number;
}): { url: string; nextIndex: number } | undefined {
    const start = findProtocol(text, from);
    if (start === -1) return undefined;

    let end = start;
    while (end < text.length && isUrlBodyCharacter(text, end)) {
        end += 1;
    }

    return {
        url: withoutTrailingPunctuation(text.slice(start, end)),
        nextIndex: end,
    };
}

/** Index of the next ASCII `http://` or `https://`. */
function findProtocol(text: string, from: number): number {
    for (let index = from; index < text.length; index += 1) {
        if (startsWithProtocol(text, index)) return index;
    }

    return -1;
}

/** Whether `text` at `index` starts with `http://` or `https://`. */
function startsWithProtocol(text: string, index: number): boolean {
    return (
        matchesAsciiIgnoreCase(text, index, "http://") ||
        matchesAsciiIgnoreCase(text, index, "https://")
    );
}

/** Whether `text` at `index` matches `needle` in ASCII case. */
function matchesAsciiIgnoreCase(
    text: string,
    index: number,
    needle: string,
): boolean {
    if (index + needle.length > text.length) return false;

    for (let offset = 0; offset < needle.length; offset += 1) {
        const actual = text.charAt(index + offset);
        const expected = needle.charAt(offset);
        if (actual !== expected && actual !== expected.toUpperCase()) {
            return false;
        }
    }

    return true;
}

/** Whether the character at `index` may continue a URL body. */
function isUrlBodyCharacter(text: string, index: number): boolean {
    const character = text.charAt(index);
    if (
        (character === "," || character === ";") &&
        startsWithProtocolAtNext(text, index + 1)
    ) {
        return false;
    }

    if (character === "\u200c" || character === "\u200d") return true;

    const code = text.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
        const next = text.charCodeAt(index + 1);
        if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
        const previous = text.charCodeAt(index - 1);
        if (!(previous >= 0xd800 && previous <= 0xdbff)) return false;
    }

    if (/\s/u.test(character)) return false;
    if (/[\p{Cc}\p{Cf}]/u.test(character)) return false;
    if ('\\<>"`'.includes(character)) return false;

    return true;
}

/** Whether a protocol starts at `index`. */
function startsWithProtocolAtNext(text: string, index: number): boolean {
    return startsWithProtocol(text, index);
}

/** Removes sentence marks, quotes and unmatched closing brackets. */
function withoutTrailingPunctuation(candidate: string): string {
    let end = candidate.length;
    let unmatchedRound = countUnmatched(candidate, "(", ")");
    let unmatchedSquare = countUnmatched(candidate, "[", "]");
    for (; end > 0; end -= 1) {
        const last = candidate.charAt(end - 1);
        if (last === ")" && unmatchedRound > 0) unmatchedRound -= 1;
        else if (last === "]" && unmatchedSquare > 0) unmatchedSquare -= 1;
        else if (!/[.,;:!?'’”]/u.test(last)) break;
    }

    return candidate.slice(0, end);
}

/** How many more `close` than `open` characters `text` has. */
function countUnmatched(text: string, open: string, close: string): number {
    return text.split(close).length - text.split(open).length;
}
