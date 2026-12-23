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
const addressTriggerExpression = /:\/\/|www\./giu;
// Letters, digits and the marks a domain name holds, emoji domains included.
const hostExpression =
    /(?:[\p{L}\p{M}\p{N}\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}._%\u00b7\u30fb\uff0e\uff61-]|\u200c|\u200d)*/uy;
const portExpression = /(?::\d+)?/y;
// Bounded, so a long run without spaces is still read in linear time.
const credentialsExpression = /[\p{L}\p{M}\p{N}._~%!$&'()*+,;=:-]{0,256}@/uy;
// A top-level domain written in ASCII from end to end.
const asciiEndingExpression = /^(?:xn--[a-z0-9-]+|[a-z]{2,})$/iu;
// Endings common enough to end a host even when a later label is in ASCII.
const commonEndingExpression = /^(?:com|net|org|edu|gov)$/iu;
// A top-level domain in ASCII that a letter or sign of another script follows.
const gluedTopLevelExpression =
    /^(?:xn--[a-z0-9-]+|[a-z]{2,})(?=[^\0-\x7f])(?![\p{Script=Latin}\p{M}])/iu;
const joinedToWordExpression = /[\p{Script=Latin}\p{M}\p{N}_.@/-]$/u;
const trailingPunctuationExpression = /[.,;:!?…'‘’“”«»‹›]/u;
const asciiPairs = ["()", "[]"];
const fullWidthPairs = ["（）", "【】", "「」", "『』", "〈〉", "《》"];

/** The most full reads of marked `www.` addresses in one unbroken run. */
const maximumMarkedReads = 4;

/** What reading one address told. */
type ReadAddressType = { end: number; isAddress: boolean; bodyEnd: number };

/**
 * What the last marked `www.` address that its marks did not close told
 * about the run it is in.
 */
type UnclosedRunType = {
    /** Index after the body that was read. */
    until: number;
    /** Where the address ended, when it was one. */
    end: number | undefined;
    /** How many addresses of this body were read. */
    reads: number;
};

/** A stretch of text that is written like a web address. */
export type WebRunType = {
    /** Index of the first code unit. */
    start: number;
    /** Index after the last code unit. */
    end: number;
    /** Whether it is a web address. Otherwise nothing inside it is read. */
    isAddress: boolean;
};

/**
 * Finds the stretches of `text` that are written like a web address, in
 * order and without overlap.
 *
 * An `http://`, `https://` or `www.` address that passes the URL rules has
 * `isAddress`. Any other run that holds `://`, such as
 * `ftp://ada@example.com` or `http://localhost`, is returned without it, so
 * that no address, hashtag or mention is read inside it.
 *
 * @example
 * findWebRuns("see www.a.com.") // [{ start: 4, end: 13, isAddress: true }]
 */
export function findWebRuns(text: string): WebRunType[] {
    const runs: WebRunType[] = [];
    const trigger = new RegExp(addressTriggerExpression);
    const countOpenBraces = createBraceCounter(text);
    // A refused `www.` run is not read again from a `www.` inside it.
    let refusedUntil = 0;
    const unclosed: UnclosedRunType = { until: 0, end: undefined, reads: 0 };
    let match = trigger.exec(text);
    while (match !== null) {
        const at = match.index;
        if (match[0] === "://") {
            const run = readSchemeRun(text, at, countOpenBraces);
            runs.push(run.run);
            trigger.lastIndex = run.bodyEnd;
        } else if (at >= refusedUntil) {
            const found = readBareAddress({
                text,
                at,
                unclosed,
                countOpenBraces,
            });
            if (found?.isAddress === true) {
                runs.push({ start: at, end: found.end, isAddress: true });
                trigger.lastIndex = found.bodyEnd;
            } else if (found !== undefined) {
                refusedUntil = found.bodyEnd;
            }
        }

        match = trigger.exec(text);
    }

    return runs;
}

/**
 * Gives a function that counts the `{` still open before an index. The
 * indexes it is asked for only grow, so the text is read once.
 */
function createBraceCounter(text: string): (index: number) => number {
    let cursor = 0;
    let depth = 0;

    return (index) => {
        for (; cursor < index; cursor += 1) {
            const character = text.charAt(cursor);
            if (character === "{") depth += 1;
            else if (character === "}" && depth > 0) depth -= 1;
        }

        return depth;
    };
}

/**
 * Reads the `www.` address at `at`. The result is `undefined` when it
 * continues a word. Marks around the whole address, as in `__www.a.com__`,
 * continue none.
 *
 * Many marked addresses that no marks close can share one long run. To stay
 * linear, a later one is read only when its closing marks are where the
 * last one ended, and only a few times.
 */
function readBareAddress({
    text,
    at,
    unclosed,
    countOpenBraces,
}: {
    text: string;
    at: number;
    unclosed: UnclosedRunType;
    countOpenBraces: (index: number) => number;
}): ReadAddressType | undefined {
    const read = (): ReadAddressType =>
        readAddress({
            text,
            start: at,
            hostStart: at,
            matches: matchesBareWebAddress,
            openBraces: countOpenBraces(at),
        });
    if (!isJoinedToWord(text, at)) return read();
    const marksStart = findOpeningMarks(text, at);
    if (isJoinedToWord(text, marksStart)) return undefined;

    const closing = text.slice(marksStart, at).split("").reverse().join("");
    const isKnown = at < unclosed.until;
    if (isKnown && !mayClose(text, closing, unclosed)) return undefined;
    const found = read();
    if (text.startsWith(closing, found.end)) return found;

    unclosed.reads = isKnown ? unclosed.reads + 1 : 1;
    unclosed.until = found.bodyEnd;
    unclosed.end = found.isAddress ? found.end : undefined;

    return undefined;
}

/** Whether another marked address of an unclosed run is worth reading. */
function mayClose(
    text: string,
    closing: string,
    { end, reads }: UnclosedRunType,
): boolean {
    if (reads >= maximumMarkedReads) return false;
    if (end === undefined) return true;

    return (
        text.startsWith(closing, end) ||
        text.startsWith(closing, end - closing.length)
    );
}

/** The run around the `://` at `at`, and where the scan goes on. */
function readSchemeRun(
    text: string,
    at: number,
    countOpenBraces: (index: number) => number,
): { run: WebRunType; bodyEnd: number } {
    const start = findProtocolStart(text, at);
    if (start === undefined) {
        const bodyEnd = findBodyEnd(text, at);

        return { run: { start: at, end: bodyEnd, isAddress: false }, bodyEnd };
    }

    const { end, isAddress, bodyEnd } = readAddress({
        text,
        start,
        hostStart: at + 3,
        matches: matchesUrl,
        openBraces: countOpenBraces(start),
    });

    return { run: { start, end, isAddress }, bodyEnd };
}

/**
 * Reads the address that starts at `start` and whose host starts at
 * `hostStart`. A refused one covers its whole body.
 */
function readAddress({
    text,
    start,
    hostStart,
    matches,
    openBraces,
}: {
    text: string;
    start: number;
    hostStart: number;
    matches: (address: string) => boolean;
    openBraces: number;
}): ReadAddressType {
    const hostEnd = findHostEnd(text, hostStart);
    const bodyEnd = goesPastHost(text, hostStart, hostEnd)
        ? findBodyEnd(text, start)
        : hostEnd;
    const address = withoutClosingMarks({
        text,
        start,
        address: withoutTrailingPunctuation(
            text.slice(start, bodyEnd),
            openBraces,
        ),
        openBraces,
    });
    if (matches(address)) {
        return { end: start + address.length, isAddress: true, bodyEnd };
    }

    const refusedEnd = findBodyEnd(text, start);

    return { end: refusedEnd, isAddress: false, bodyEnd: refusedEnd };
}

/**
 * Index after the host and port at `hostStart`: the first character that
 * cannot continue them. A hyphen or underscore at the end is left out, and
 * so is text of another script after an ASCII top-level domain. The `http`
 * or `https` of an address that follows at once is not part of the host.
 */
function findHostEnd(text: string, hostStart: number): number {
    hostExpression.lastIndex = hostStart;
    let host = (hostExpression.exec(text) as RegExpExecArray)[0];
    if (text.startsWith("://", hostStart + host.length)) {
        host = host.replace(/https?$/iu, "");
    }
    const length = measureDomain(host);
    if (length < host.length) return hostStart + length;

    portExpression.lastIndex = hostStart + length;
    portExpression.exec(text);

    return portExpression.lastIndex;
}

/**
 * How much of the run of host characters is the domain.
 *
 * Other scripts written right after an ending such as `.com` are not part of
 * it, even when more dots follow. A label such as `abc中文` stays in a name
 * that ends in ASCII, as in `www.abc中文.com`.
 */
function measureDomain(host: string): number {
    let end = host.length;
    while (end > 0 && "-_.".includes(host.charAt(end - 1))) end -= 1;
    const tail = host.slice(end);
    const length = tail.includes("-") || tail.includes("_") ? end : host.length;

    const labels = host.slice(0, end).split(".");
    const isAsciiEnded = asciiEndingExpression.test(labels.at(-1) as string);
    let labelStart = 0;
    for (const [index, label] of labels.entries()) {
        const ending = gluedTopLevelExpression.exec(label)?.[0];
        const isEnd =
            index > 0 &&
            ending !== undefined &&
            (!isAsciiEnded || commonEndingExpression.test(ending));
        if (isEnd) return labelStart + ending.length;
        labelStart += label.length + 1;
    }

    return length;
}

/**
 * Whether the address goes on after its host and port: with a path, a query
 * or a fragment, or because what was read is the credentials or an IPv6
 * address, which are refused as a whole. A domain with a dot that a comma
 * or semicolon follows is not read as credentials, so the address of
 * `https://a.com,ada@b.com` ends before the comma.
 */
function goesPastHost(
    text: string,
    hostStart: number,
    hostEnd: number,
): boolean {
    const next = text.charAt(hostEnd);
    if (next === "/" || next === "?" || next === "#") return true;
    if (text.charAt(hostStart) === "[") return true;
    const isListed = next === "," || next === ";";
    if (isListed && text.slice(hostStart, hostEnd).includes(".")) return false;
    credentialsExpression.lastIndex = hostStart;

    return credentialsExpression.test(text);
}

/** Where the `http` or `https` before the `://` at `at` starts. */
function findProtocolStart(text: string, at: number): number | undefined {
    if (text.slice(Math.max(0, at - 5), at).toLowerCase() === "https") {
        return at - 5;
    }
    if (text.slice(Math.max(0, at - 4), at).toLowerCase() === "http") {
        return at - 4;
    }

    return undefined;
}

/** Whether the `www.` at `at` continues a word, a host or a path. */
function isJoinedToWord(text: string, at: number): boolean {
    return joinedToWordExpression.test(text.slice(Math.max(0, at - 2), at));
}

/**
 * Index after the body of the address that starts at `start`. A closing
 * full-width bracket that the address did not open ends it.
 */
function findBodyEnd(text: string, start: number): number {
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

    return end;
}

/** Whether the character at `index` may continue a URL body. */
function isUrlBodyCharacter(text: string, index: number): boolean {
    const character = text.charAt(index);
    if (
        (character === "," || character === ";") &&
        startsAddress(text, index + 1)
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

/** Whether `http://`, `https://` or `www.` starts at `index`. */
function startsAddress(text: string, index: number): boolean {
    return /^(?:https?:\/\/|www\.)/iu.test(text.slice(index, index + 8));
}

/**
 * Where the run of `*`, `_` and `~~` that ends at `start` begins, as
 * Markdown writes bold, italic and struck text.
 */
function findOpeningMarks(text: string, start: number): number {
    let index = start;
    while (index > 0) {
        const last = text.charAt(index - 1);
        if (last === "*" || last === "_") index -= 1;
        else if (last === "~" && text.charAt(index - 2) === "~") index -= 2;
        else break;
    }

    return index;
}

/**
 * Removes from the end of `address` the marks that close the ones right
 * before it, and then the punctuation they held.
 */
function withoutClosingMarks({
    text,
    start,
    address,
    openBraces,
}: {
    text: string;
    start: number;
    address: string;
    openBraces: number;
}): string {
    const marks = text.slice(findOpeningMarks(text, start), start);
    const closing = marks.split("").reverse().join("");
    if (closing === "" || !address.endsWith(closing)) return address;

    return withoutTrailingPunctuation(
        address.slice(0, -closing.length),
        openBraces,
    );
}

/**
 * Removes sentence marks, quotes and unmatched closing brackets. A `}` is
 * removed only when it closes one of the `openBraces` before the address.
 */
function withoutTrailingPunctuation(
    candidate: string,
    openBraces: number,
): string {
    const unmatched = new Map(
        asciiPairs.map((pair) => [
            pair.charAt(1),
            countUnmatched(candidate, pair.charAt(0), pair.charAt(1)),
        ]),
    );
    const braces = countUnmatched(candidate, "{", "}");
    unmatched.set("}", Math.min(braces, openBraces));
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
 * Whether `address`, which starts with `www.`, is a web address once
 * `https://` is put before it. It has a name between `www` and the top-level
 * label, so `www.com` is refused.
 */
function matchesBareWebAddress(address: string): boolean {
    const host = address.split(/[/?#]/u, 1)[0] as string;

    return host.split(".").length >= 3 && matchesUrl(`https://${address}`);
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
