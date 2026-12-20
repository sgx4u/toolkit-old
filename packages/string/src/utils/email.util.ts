import {
    fitsDnsLengths,
    hasNonAscii,
    isAsciiHostnameLabel,
    isAsciiTopLevelLabel,
    isInternationalHostnameLabel,
    isTopLevelLabel,
} from "./hostname.util.js";
import { matchesIpv4, matchesIpv6 } from "./ip-address.util.js";

const maximumAddressLength = 254;
const maximumLocalLength = 64;
const letterExpression = /^\p{L}$/u;
const numberExpression = /^\p{N}$/u;

/** Resolved email flags after defaults are applied. */
export type EmailCheckOptionsType = {
    allowDisplayName: boolean;
    requireTopLevelDomain: boolean;
    allowIpDomain: boolean;
    allowUtf8LocalPart: boolean;
    allowInternationalDomain: boolean;
};

/**
 * Whether `text` is an address, optionally wrapped as a display name.
 *
 * @example
 * matchesEmail({ text: "ada@example.com", allowDisplayName: false, requireTopLevelDomain: true, allowIpDomain: false, allowUtf8LocalPart: true, allowInternationalDomain: false }) // true
 */
export function matchesEmail({
    text,
    ...options
}: { text: string } & EmailCheckOptionsType): boolean {
    if (text.length === 0) return false;

    let address = text;
    if (text.includes("<") || text.includes(">")) {
        if (!options.allowDisplayName) return false;

        const peeled = addressInsideDisplayName(text);
        if (peeled === undefined) return false;

        address = peeled;
    }

    return matchesBareAddress({ address, options });
}

/**
 * Reads the address from `Name <user@domain>`.
 *
 * The result is `undefined` when the wrapper is not that shape.
 */
function addressInsideDisplayName(text: string): string | undefined {
    if (!text.endsWith(">")) return undefined;

    const openIndex = text.lastIndexOf("<");
    if (openIndex <= 0) return undefined;

    const displayName = text.slice(0, openIndex).trim();
    const address = text.slice(openIndex + 1, -1).trim();
    if (displayName.length === 0 || address.length === 0) return undefined;
    if (hasDisplayNameBreak(displayName)) return undefined;

    return address;
}

/** Whether `displayName` holds a line break or an angle bracket. */
function hasDisplayNameBreak(displayName: string): boolean {
    return (
        displayName.includes("\r") ||
        displayName.includes("\n") ||
        displayName.includes("<") ||
        displayName.includes(">")
    );
}

/** Whether `address` is a single `local@domain` value. */
function matchesBareAddress({
    address,
    options,
}: {
    address: string;
    options: EmailCheckOptionsType;
}): boolean {
    if (
        address.length === 0 ||
        address.length > maximumAddressLength ||
        /\s/u.test(address)
    ) {
        return false;
    }

    const atIndex = address.indexOf("@");
    if (atIndex <= 0 || atIndex !== address.lastIndexOf("@")) return false;

    const localPart = address.slice(0, atIndex);
    const domain = address.slice(atIndex + 1);
    if (localPart.length > maximumLocalLength) return false;
    if (!matchesLocalPart(localPart, options.allowUtf8LocalPart)) return false;

    return matchesEmailDomain({ domain, options });
}

/** Whether `localPart` is a dotted run of atom characters. */
function matchesLocalPart(localPart: string, allowUtf8: boolean): boolean {
    if (
        localPart.startsWith(".") ||
        localPart.endsWith(".") ||
        localPart.includes("..")
    ) {
        return false;
    }

    for (const atom of localPart.split(".")) {
        for (const character of atom) {
            if (!isLocalAtom(character, allowUtf8)) return false;
        }
    }

    return true;
}

/** Whether `character` may appear in a local-part atom. */
function isLocalAtom(character: string, allowUtf8: boolean): boolean {
    if (character.length === 1) {
        const code = character.charCodeAt(0);
        if (isAsciiAtom(code)) return true;
    }

    if (!allowUtf8) return false;

    return letterExpression.test(character) || numberExpression.test(character);
}

/** Whether `code` is an ASCII local-part atom character. */
function isAsciiAtom(code: number): boolean {
    if (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122)
    ) {
        return true;
    }

    return (
        code === 33 ||
        code === 35 ||
        code === 36 ||
        code === 37 ||
        code === 38 ||
        code === 39 ||
        code === 42 ||
        code === 43 ||
        code === 45 ||
        code === 47 ||
        code === 61 ||
        code === 63 ||
        code === 94 ||
        code === 95 ||
        code === 96 ||
        code === 123 ||
        code === 124 ||
        code === 125 ||
        code === 126
    );
}

/** Whether `domain` is a hostname or an allowed IP literal. */
function matchesEmailDomain({
    domain,
    options,
}: {
    domain: string;
    options: EmailCheckOptionsType;
}): boolean {
    if (domain.startsWith("[") && domain.endsWith("]")) {
        if (!options.allowIpDomain) return false;

        const literal = domain.slice(1, -1);
        return matchesIpv4(literal) || matchesIpv6(literal);
    }

    if (
        domain.length === 0 ||
        domain.length > 253 ||
        domain.startsWith(".") ||
        domain.endsWith(".") ||
        domain.includes("..")
    ) {
        return false;
    }

    if (!options.allowInternationalDomain && hasNonAscii(domain)) return false;

    const labels = domain.split(".");
    if (options.requireTopLevelDomain && labels.length < 2) return false;

    for (const [index, label] of labels.entries()) {
        const isLast = index === labels.length - 1;
        const isAccepted =
            isLast && options.requireTopLevelDomain
                ? isEmailTopLevel(label, options.allowInternationalDomain)
                : isEmailLabel(label, options.allowInternationalDomain);
        if (!isAccepted) return false;
    }

    return fitsDnsLengths(labels);
}

/** Whether `label` is an email hostname label. */
function isEmailLabel(label: string, allowInternational: boolean): boolean {
    return allowInternational
        ? isInternationalHostnameLabel(label)
        : isAsciiHostnameLabel(label);
}

/** Whether `label` is an email top-level label. */
function isEmailTopLevel(label: string, allowInternational: boolean): boolean {
    return allowInternational
        ? isTopLevelLabel(label)
        : isAsciiTopLevelLabel(label);
}
