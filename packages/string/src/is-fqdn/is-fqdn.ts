import { readTextArguments } from "../utils/arguments.util.js";
import {
    fitsDnsLengths,
    hasNonAscii,
    isInternationalHostnameLabel,
    isTopLevelLabel,
    isUnderscoreHostnameLabel,
} from "../utils/hostname.util.js";
import type { IsFqdnArgumentsType } from "./is-fqdn.type.js";

/**
 * Reports whether text is a hostname, not a full URL.
 *
 * The call takes the text itself or one arguments object. Labels are at most
 * 63 characters and the whole name is at most 253, measured in the ASCII
 * form DNS stores, so a label with letters outside ASCII is measured as its
 * punycode. A scheme, path, port,
 * space, or at-sign is rejected. The default rules require a top-level label
 * and reject underscores, wildcards, and letters outside ASCII, as `isEmail`
 * does. Empty text and any other shape give `false`. Nothing throws and no
 * input is mutated.
 *
 * @example
 * isFqdn("example.com") // true
 * isFqdn({ text: "localhost", requireTopLevelDomain: false }) // true
 * isFqdn({ text: "münchen.de", allowInternationalDomain: true }) // true
 * isFqdn("https://example.com") // false
 * @see {@link isEmail} Checks an address whose domain uses the same labels.
 * @see {@link isUrl} Checks a complete URL.
 */
export function isFqdn(input: string | IsFqdnArgumentsType): boolean {
    const {
        text,
        requireTopLevelDomain = true,
        allowUnderscore = false,
        allowWildcard = false,
        allowInternationalDomain = false,
    } = readTextArguments<IsFqdnArgumentsType>(input);

    return matchesFqdn({
        text,
        requireTopLevelDomain,
        allowUnderscore,
        allowWildcard,
        allowInternationalDomain,
    });
}

/** Whether `text` is a hostname for the given flags. */
function matchesFqdn({
    text,
    requireTopLevelDomain,
    allowUnderscore,
    allowWildcard,
    allowInternationalDomain,
}: {
    text: string;
    requireTopLevelDomain: boolean;
    allowUnderscore: boolean;
    allowWildcard: boolean;
    allowInternationalDomain: boolean;
}): boolean {
    if (text.length === 0 || text.length > 253) return false;
    if (hasForbiddenHostCharacter(text)) return false;
    if (!allowInternationalDomain && hasNonAscii(text)) return false;

    let hostname = text;
    if (hostname.startsWith("*.")) {
        if (!allowWildcard) return false;

        hostname = hostname.slice(2);
    }

    if (hostname.includes("*")) return false;
    if (
        hostname.length === 0 ||
        hostname.startsWith(".") ||
        hostname.endsWith(".") ||
        hostname.includes("..")
    ) {
        return false;
    }

    const labels = hostname.split(".");
    if (requireTopLevelDomain && labels.length < 2) return false;

    for (const [index, label] of labels.entries()) {
        const isLast = index === labels.length - 1;
        if (isLast && requireTopLevelDomain) {
            if (!isTopLevelLabel(label)) return false;

            continue;
        }

        const accepted = allowUnderscore
            ? isUnderscoreHostnameLabel(label)
            : isInternationalHostnameLabel(label);
        if (!accepted) return false;
    }

    return fitsDnsLengths(labels);
}

/** Whether `text` holds a character that cannot appear in a hostname. */
function hasForbiddenHostCharacter(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (
            character === "/" ||
            character === "\\" ||
            character === "?" ||
            character === "#" ||
            character === "@" ||
            character === ":" ||
            character === "[" ||
            character === "]" ||
            /\s/u.test(character)
        ) {
            return true;
        }
    }

    return false;
}
