/** Fields read from a parsed URL. */
type ParsedUrlType = {
    protocol: string;
    username: string;
    password: string;
    hostname: string;
};

type UrlInstanceType = ParsedUrlType;

type UrlConstructorType = {
    new (text: string): UrlInstanceType;
    canParse(text: string): boolean;
};

const asciiHostExpression = /^[ -~]*$/u;
const letterTopLevelExpression = /^\p{L}{2,63}$/u;
const punycodeTopLevelExpression = /^xn--[a-z0-9-]{1,58}[a-z0-9]$/u;
const droppedHostCharacterExpression =
    /%|(?!\u200c|\u200d)\p{Default_Ignorable_Code_Point}/u;
const portTailExpression = /:([^\]:]*)$/u;
const portShapeExpression = /^(?:0|[1-9]\d*)$/u;
const endingPunctuationExpression = /[。，！？；：、]/u;
const trailingPunctuationExpression = /[.,;:!?…'‘’“”«»‹›]/u;
const asciiPairs = ["()", "[]"];
const fullWidthPairs = ["（）", "【】", "「」", "『』", "〈〉", "《》"];

/**
 * Finds URLs in the text.
 *
 * Each result uses the default URL rules: `http` or `https`, a protocol,
 * a top-level domain, and no localhost, IP host or credentials. A URL
 * ends at whitespace, a control, a hidden character such as a zero-width
 * space, a backslash, an angle bracket, a double quote or a backtick, at
 * one of the marks `。，！？；：、` of Chinese and Japanese writing, at a
 * closing bracket such as `）` or `」` that the URL did not open, and at a
 * comma or semicolon that another URL follows. The zero-width joiner and
 * non-joiner do not end it, because some scripts write them inside words.
 * Sentence punctuation such as `.` or `…`, quotes such as `”` or `»` and
 * unmatched `)` and `]` are left off the end.
 * Matches are returned in order.
 * An input with no URL returns `[]`. Nothing throws and no input is
 * mutated.
 *
 * @example
 * extractUrls("See https://example.com/docs.") // ["https://example.com/docs"]
 * extractUrls("see https://example.com.") // ["https://example.com"]
 * extractUrls("看 https://example.com/a。然后") // ["https://example.com/a"]
 * extractUrls("none") // []
 * @see {@link extractEmails} Finds email addresses.
 * @see {@link extractHashtags} Finds hashtags.
 * @see {@link extractMentions} Finds `@` mentions.
 */
export function extractUrls(text: string): string[] {
    const results: string[] = [];
    let from = 0;
    while (from < text.length) {
        const candidate = readUrlCandidate({ text, from });
        if (candidate === undefined) break;

        if (matchesUrl(candidate.url)) results.push(candidate.url);

        from = Math.max(candidate.nextIndex, from + 1);
    }

    return results;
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

    const openCounts = new Map<string, number>();
    let end = start;
    for (; end < text.length && isUrlBodyCharacter(text, end); end += 1) {
        const character = text.charAt(end);
        const pair = fullWidthPairs.find((each) => each.includes(character));
        if (pair === undefined) continue;

        const count = openCounts.get(pair) ?? 0;
        const isOpening = pair.startsWith(character);
        if (!isOpening && count === 0) break;
        openCounts.set(pair, isOpening ? count + 1 : count - 1);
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
    if (endingPunctuationExpression.test(character)) return false;

    return true;
}

/** Whether a protocol starts at `index`. */
function startsWithProtocolAtNext(text: string, index: number): boolean {
    return startsWithProtocol(text, index);
}

/** Removes sentence marks, quotes and unmatched closing brackets. */
function withoutTrailingPunctuation(candidate: string): string {
    const unmatched = new Map(
        asciiPairs.map((pair) => [
            pair.charAt(1),
            countUnmatched(candidate, pair.charAt(0), pair.charAt(1)),
        ]),
    );
    let end = candidate.length;
    for (; end > 0; end -= 1) {
        const last = candidate.charAt(end - 1);
        const surplus = unmatched.get(last) ?? 0;
        if (surplus > 0) unmatched.set(last, surplus - 1);
        else if (!trailingPunctuationExpression.test(last)) break;
    }

    return candidate.slice(0, end);
}

/** How many more `close` than `open` characters `text` has. */
function countUnmatched(text: string, open: string, close: string): number {
    return text.split(close).length - text.split(open).length;
}

/**
 * Parses `text` as a URL when the platform `URL` parser accepts it.
 *
 * A missing parser, a refused string and a constructor throw all give
 * `undefined`.
 *
 * @example
 * parseUrlText("https://example.com")?.hostname // "example.com"
 */
function parseUrlText(text: string): ParsedUrlType | undefined {
    const UrlConstructor = readUrlConstructor();
    if (UrlConstructor === undefined) return undefined;
    if (!canParseUrl(UrlConstructor, text)) return undefined;

    try {
        const parsed = new UrlConstructor(text);
        return {
            protocol: parsed.protocol,
            username: parsed.username,
            password: parsed.password,
            hostname: parsed.hostname,
        };
    } catch {
        return undefined;
    }
}

/**
 * Whether `text` is a complete `http` or `https` URL, written as it should
 * be, whose host is a domain name with a top-level label. A URL with
 * credentials, an IP host or `localhost` is refused.
 *
 * @example
 * matchesUrl("https://example.com/path") // true
 * matchesUrl("https://localhost") // false
 */
function matchesUrl(text: string): boolean {
    const parsed = parseUrl(text);
    if (parsed === undefined) return false;
    if (parsed.username.length > 0 || parsed.password.length > 0) {
        return false;
    }

    return matchesUrlHost(parsed.hostname);
}

/** Reads the platform `URL` constructor when it exists. */
function readUrlConstructor(): UrlConstructorType | undefined {
    const candidate = (globalThis as { URL?: UrlConstructorType }).URL;
    if (candidate === undefined) return undefined;

    return candidate;
}

/** Whether `UrlConstructor` accepts `text`. A throw is treated as a refusal. */
function canParseUrl(
    UrlConstructor: UrlConstructorType,
    text: string,
): boolean {
    try {
        return UrlConstructor.canParse(text);
    } catch {
        return false;
    }
}

/**
 * Parses a candidate, which starts with `http://` or `https://` and holds no
 * whitespace, control, backslash or lone surrogate, because the scan stops
 * at each of those. The result is `undefined` when the text is not a URL as
 * written.
 */
function parseUrl(candidate: string): ParsedUrlType | undefined {
    const authorityStart = candidate.indexOf("://") + 3;
    if (candidate.charAt(authorityStart) === "/") return undefined;
    const parsed = parseUrlText(candidate);
    if (parsed === undefined) return undefined;

    let authority = "";
    for (const part of candidate.slice(authorityStart).split(/[/?#]/u, 1)) {
        authority = part;
    }

    return isAuthorityAsWritten({ authority, parsed }) ? parsed : undefined;
}

/**
 * Whether the parser kept the credentials, host and port as they stand.
 *
 * Case and punycode do not count, because both are the same host. An IPv6
 * address has several valid spellings, so it is not compared.
 */
function isAuthorityAsWritten({
    authority,
    parsed,
}: {
    authority: string;
    parsed: ParsedUrlType;
}): boolean {
    const hostStart = authority.lastIndexOf("@") + 1;
    if (
        hostStart > 0 &&
        parsed.username.length === 0 &&
        parsed.password.length === 0
    ) {
        return false;
    }

    const hostAndPort = authority.slice(hostStart);
    const port = portTailExpression.exec(hostAndPort)?.[1];
    if (port !== undefined && !portShapeExpression.test(port)) return false;

    const host =
        port === undefined
            ? hostAndPort
            : hostAndPort.slice(0, -port.length - 1);
    if (host.startsWith("[")) return true;
    if (asciiHostExpression.test(host)) {
        return host.toLowerCase() === parsed.hostname.toLowerCase();
    }

    return !droppedHostCharacterExpression.test(host);
}

/**
 * Whether the hostname is a domain name with a top-level label. An IP
 * address and `localhost` have no such label, so they are refused.
 */
function matchesUrlHost(hostname: string): boolean {
    if (hostname.length === 0 || isOverDnsLimits(hostname)) return false;

    return hasTopLevelDomain(hostname);
}

/**
 * Whether `hostname`, which the parser wrote in its ASCII form, is longer
 * than DNS allows. A trailing dot does not count.
 */
function isOverDnsLimits(hostname: string): boolean {
    const trimmed = hostname.endsWith(".") ? hostname.slice(0, -1) : hostname;
    if (trimmed.length > 253) return true;

    for (const label of trimmed.split(".")) {
        if (label.length > 63) return true;
    }

    return false;
}

/**
 * Whether `hostname` has a dot and a top-level label.
 *
 * A trailing dot is ignored. The last label may be letters or a punycode
 * label, because the URL parser rewrites international names to punycode.
 */
function hasTopLevelDomain(hostname: string): boolean {
    const trimmed = hostname.endsWith(".") ? hostname.slice(0, -1) : hostname;
    const labels = trimmed.split(".");
    if (labels.length < 2) return false;
    for (const label of labels) {
        if (label.length === 0) return false;
    }

    let topLevel = "";
    for (const label of labels) topLevel = label;
    if (letterTopLevelExpression.test(topLevel)) return true;

    return punycodeTopLevelExpression.test(topLevel);
}
