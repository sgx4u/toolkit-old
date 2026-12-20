import { matchesIpv4, matchesIpv6 } from "./ip-address.util.js";

/** Fields read from a parsed URL. */
export type ParsedUrlType = {
    protocol: string;
    username: string;
    password: string;
    hostname: string;
};

/** Flags that decide whether a parsed URL is accepted. */
export type UrlCheckOptionsType = {
    protocols: readonly string[];
    requireProtocol: boolean;
    requireTopLevelDomain: boolean;
    allowLocalhost: boolean;
    allowCredentials: boolean;
    allowIp: boolean;
};

type UrlInstanceType = ParsedUrlType;

type UrlConstructorType = {
    new (text: string): UrlInstanceType;
    canParse(text: string): boolean;
};

const protocolExpression = /^[a-z][a-z0-9+.-]*:\/\//iu;
const repairedCharacterExpression = /[\s\p{Cc}\\]/u;
const asciiHostExpression = /^[ -~]*$/u;
const letterTopLevelExpression = /^\p{L}{2,63}$/u;
const punycodeTopLevelExpression = /^xn--[a-z0-9-]{1,58}[a-z0-9]$/u;
const localhostExpression = /^localhost\.?$/iu;
const droppedHostCharacterExpression =
    /%|(?!\u200c|\u200d)\p{Default_Ignorable_Code_Point}/u;
const portTailExpression = /:([^\]:]*)$/u;
const portShapeExpression = /^(?:0|[1-9]\d*)$/u;

/**
 * Parses `text` as a URL when the platform `URL` parser accepts it.
 *
 * A missing parser, a refused string and a constructor throw all give
 * `undefined`.
 *
 * @example
 * parseUrlText("https://example.com")?.hostname // "example.com"
 */
export function parseUrlText(text: string): ParsedUrlType | undefined {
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
 * Whether `text` parses as an allowed URL.
 *
 * @example
 * matchesUrl({ text: "https://example.com/path", protocols: ["http", "https"], requireProtocol: true, requireTopLevelDomain: true, allowLocalhost: false, allowCredentials: false, allowIp: false }) // true
 */
export function matchesUrl({
    text,
    protocols,
    requireProtocol,
    requireTopLevelDomain,
    allowLocalhost,
    allowCredentials,
    allowIp,
}: { text: string } & UrlCheckOptionsType): boolean {
    const parsed = parseUrl({ text, requireProtocol });
    if (parsed === undefined) return false;
    if (!protocolAllowed(parsed.protocol, protocols)) return false;

    if (
        !allowCredentials &&
        (parsed.username.length > 0 || parsed.password.length > 0)
    ) {
        return false;
    }

    return matchesUrlHost({
        hostname: parsed.hostname,
        requireTopLevelDomain,
        allowLocalhost,
        allowIp,
    });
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

/** Whether `protocol` is on the allow-list after case and colon folding. */
function protocolAllowed(
    protocol: string,
    protocols: readonly string[],
): boolean {
    const name = protocolName(protocol);
    for (const entry of protocols) {
        if (protocolName(entry) === name) return true;
    }

    return false;
}

/**
 * Parses `text`, with `https://` in front when it may leave the protocol out.
 *
 * The result is `undefined` when the text is not a URL as written.
 */
function parseUrl({
    text,
    requireProtocol,
}: {
    text: string;
    requireProtocol: boolean;
}): ParsedUrlType | undefined {
    const candidate =
        requireProtocol || protocolExpression.test(text)
            ? text
            : `https://${text}`;
    const protocol = protocolExpression.exec(candidate)?.[0];
    if (protocol === undefined || candidate.charAt(protocol.length) === "/") {
        return undefined;
    }
    if (
        repairedCharacterExpression.test(candidate) ||
        hasLoneSurrogate(candidate)
    ) {
        return undefined;
    }

    const parsed = parseUrlText(candidate);
    if (parsed === undefined) return undefined;

    let authority = "";
    for (const part of candidate.slice(protocol.length).split(/[/?#]/u, 1)) {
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
    if (asciiHostExpression.test(host) || matchesIpv4(parsed.hostname)) {
        return host.toLowerCase() === parsed.hostname.toLowerCase();
    }

    return !droppedHostCharacterExpression.test(host);
}

/** Lower-cases a protocol and removes one trailing colon. */
function protocolName(protocol: string): string {
    const lower = protocol.toLowerCase();
    return lower.endsWith(":") ? lower.slice(0, -1) : lower;
}

/** Whether the hostname is allowed. IPv6 keeps its brackets. */
function matchesUrlHost({
    hostname,
    requireTopLevelDomain,
    allowLocalhost,
    allowIp,
}: {
    hostname: string;
    requireTopLevelDomain: boolean;
    allowLocalhost: boolean;
    allowIp: boolean;
}): boolean {
    if (hostname.length === 0 || isOverDnsLimits(hostname)) return false;

    const unbracketed =
        hostname.startsWith("[") && hostname.endsWith("]")
            ? hostname.slice(1, -1)
            : hostname;
    if (matchesIpv4(unbracketed) || matchesIpv6(unbracketed)) {
        return allowIp;
    }

    if (localhostExpression.test(unbracketed)) {
        return allowLocalhost;
    }

    if (!requireTopLevelDomain) return true;

    return hasTopLevelDomain(unbracketed);
}

/**
 * Whether the ASCII form of `hostname` is longer than DNS allows.
 *
 * A trailing dot does not count. The parser leaves an international host
 * percent-encoded for a protocol it does not know, so that host is read again
 * with `https` to get its punycode.
 */
function isOverDnsLimits(hostname: string): boolean {
    const httpsUrl = `https://${hostname}`;
    const parsed = hostname.includes("%") ? parseUrlText(httpsUrl) : undefined;
    const asciiHostname = parsed === undefined ? hostname : parsed.hostname;
    const trimmed = asciiHostname.endsWith(".")
        ? asciiHostname.slice(0, -1)
        : asciiHostname;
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

/** Whether `text` holds half of a surrogate pair. */
function hasLoneSurrogate(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code >= 0xd800 && code <= 0xdbff) {
            const next = text.charCodeAt(index + 1);
            if (!(next >= 0xdc00 && next <= 0xdfff)) return true;

            index += 1;
            continue;
        }

        if (code >= 0xdc00 && code <= 0xdfff) return true;
    }

    return false;
}
