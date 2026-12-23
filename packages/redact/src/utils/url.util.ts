import type { RedactionRangeType } from "../types/redaction.type.js";
import { safeDecode } from "./decode.util.js";
import { findSecrets } from "./secret.util.js";
import { isSensitiveName } from "./sensitive-name.util.js";

// Parameters that hold a secret in a URL, though an object key of the same
// name usually does not.
const urlSecretNames = ["code", "key", "sig", "sid"];

/**
 * Finds the password and the secret parameter values of a URL, left to right.
 * Ranges do not overlap.
 *
 * @example
 * findUrlSecretRanges("/a?token=x") // [{ start: 9, end: 10 }]
 */
export function findUrlSecretRanges(
    url: string,
    moreNames: readonly string[] = [],
): RedactionRangeType[] {
    const names = new Set([...urlSecretNames, ...moreNames]);

    return mergeRanges([
        ...findPasswordRanges(url),
        ...findParameterRanges(url, names),
        ...findSecrets(url),
    ]);
}

/** The password of `//user:password@host`. */
function findPasswordRanges(url: string): RedactionRangeType[] {
    const prefix = /^[^/?#]*\/\//.exec(url)?.[0];
    if (prefix === undefined) return [];

    const from = prefix.length;
    const authority = /^[^/?#]*/.exec(url.slice(from))![0];
    const colon = authority.indexOf(":");
    if (colon === -1) return [];

    let at = authority.lastIndexOf("@");
    if (at === -1) {
        // `user:pa/ss@host`: what follows the colon is not a port, so the
        // password holds a character that should have been percent-encoded.
        const port = authority.slice(colon + 1);
        if (authority.startsWith("[") || /^\d+$/.test(port)) return [];
        at = url.lastIndexOf("@") - from;
    }
    // `host:3000,user=jane@example.com` is a port and then an address.
    const isPort = /^\d{1,5}[,;][\w.-]{0,64}=/.test(authority.slice(colon + 1));
    if (isPort || at <= colon + 1) return [];

    return [{ start: from + colon + 1, end: from + at }];
}

/** The values of secret parameters in the query and the fragment. */
function findParameterRanges(
    url: string,
    names: ReadonlySet<string>,
): RedactionRangeType[] {
    const first = url.search(/[?#]/);
    if (first === -1) return [];

    // Delimiters sit at the odd places.
    const pieces = url.slice(first).split(/([?#&])/);
    const ranges: RedactionRangeType[] = [];
    let offset = first;
    let secretValue: RedactionRangeType | undefined;
    for (const [index, piece] of pieces.entries()) {
        const start = offset;
        offset += piece.length;
        if (index % 2 === 1) {
            // A `?` inside a secret value belongs to it.
            if (piece !== "?") secretValue = undefined;
            continue;
        }
        if (secretValue !== undefined) {
            secretValue.end = offset;
            continue;
        }

        const equals = piece.indexOf("=");
        if (equals === -1) continue;
        const value = piece.slice(equals + 1);
        const range = { start: start + equals + 1, end: offset };
        if (isSensitiveName(piece.slice(0, equals), names)) {
            secretValue = range;
            ranges.push(range);
        } else if (value.includes("%") && holdsSecret(value, names)) {
            ranges.push(range);
        }
    }

    return ranges;
}

/** Whether an encoded value, such as a return address, carries a secret. */
function holdsSecret(value: string, names: ReadonlySet<string>): boolean {
    const decoded = safeDecode(value);
    if (findSecrets(decoded).length > 0) return true;

    return decoded
        .split(/[?#&]/)
        .slice(1)
        .some((part) => {
            const equals = part.indexOf("=");

            return equals > 0 && isSensitiveName(part.slice(0, equals), names);
        });
}

/** Sorts ranges, drops empty ones and joins those that overlap. */
function mergeRanges(ranges: RedactionRangeType[]): RedactionRangeType[] {
    ranges.sort((first, second) => first.start - second.start);
    const merged: RedactionRangeType[] = [];
    for (const { start, end } of ranges) {
        if (start >= end) continue;
        const last = merged.at(-1);
        if (last !== undefined && start < last.end) {
            last.end = Math.max(last.end, end);
        } else {
            merged.push({ start, end });
        }
    }

    return merged;
}
