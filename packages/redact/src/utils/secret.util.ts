import { secretPatterns } from "../data/secret-patterns.data.js";
import type { SecretKindType } from "../redact-secrets/redact-secrets.type.js";
import { separateRanges } from "./range.util.js";

/** One secret found in a text. */
export type SecretMatchType = {
    start: number;
    end: number;
    kind: SecretKindType;
    matched: string;
};

/**
 * Finds every secret with a shape of its own, left to right. Matches do not
 * overlap: one that runs past another starts where that one ends.
 *
 * @example
 * findSecrets("no secret here") // []
 */
export function findSecrets(text: string): SecretMatchType[] {
    const found = [...findPrivateKeyMatches(text), ...findPatternMatches(text)];

    return separateRanges(found).map((match) => ({
        ...match,
        matched: text.slice(match.start, match.end),
    }));
}

/** PEM private-key blocks, found with a linear scan. */
function findPrivateKeyMatches(text: string): SecretMatchType[] {
    const matches: SecretMatchType[] = [];
    // ASCII only, so every index stays an index into `text`.
    const lower = text.replace(/[A-Z]+/g, (letters) => letters.toLowerCase());
    let searchFrom = 0;
    while (searchFrom < text.length) {
        const begin = lower.indexOf("-----begin", searchFrom);
        if (begin === -1) break;
        const headerEnd = readPrivateKeyHeaderEnd(lower, begin);
        if (headerEnd === undefined) {
            searchFrom = begin + 10;
            continue;
        }

        const endMarker = lower.indexOf("-----end", headerEnd);
        if (endMarker === -1) break;
        const footerEnd = readPrivateKeyHeaderEnd(lower, endMarker, "end");
        if (footerEnd === undefined || footerEnd - headerEnd < 64) {
            // Every header before this END marker would stop at it too.
            searchFrom = endMarker + 1;
            continue;
        }

        matches.push({
            start: begin,
            end: footerEnd,
            kind: "privateKey",
            matched: text.slice(begin, footerEnd),
        });
        searchFrom = footerEnd;
    }

    return matches;
}

/**
 * The index after a `-----BEGIN … PRIVATE KEY-----` or END header, or
 * `undefined` when `from` is not that header.
 */
function readPrivateKeyHeaderEnd(
    lower: string,
    from: number,
    edge: "begin" | "end" = "begin",
): number | undefined {
    const prefix = edge === "begin" ? "-----begin" : "-----end";
    if (!lower.startsWith(prefix, from)) return undefined;
    const close = lower.indexOf("-----", from + prefix.length);
    if (close === -1) return undefined;
    const header = lower.slice(from + prefix.length, close);
    if (header.length > 100) return undefined;
    if (!/^[ a-z0-9_-]*private key(?: block)?$/.test(header)) {
        return undefined;
    }

    return close + 5;
}

/** Matches of the shape patterns in `secretPatterns`. */
function findPatternMatches(text: string): SecretMatchType[] {
    const matches: SecretMatchType[] = [];
    for (const pattern of secretPatterns) {
        pattern.expression.lastIndex = 0;
        let match = pattern.expression.exec(text);
        while (match !== null) {
            const captured =
                pattern.kind === "authorization"
                    ? // It may run into the mark that ends a clause.
                      match[1]?.replace(/(?<![.:!])[.:!]+$/, "")
                    : match[1];
            const matched = captured ?? match[0];
            const start = match.indices?.[1]?.[0] ?? match.index;
            if (matched !== "" && (pattern.isSecret?.(matched) ?? true)) {
                matches.push({
                    start,
                    end: start + matched.length,
                    kind: pattern.kind as SecretKindType,
                    matched,
                });
            }
            match = pattern.expression.exec(text);
        }
    }

    return matches;
}
