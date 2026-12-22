import { secretPatterns } from "../data/secret-patterns.data.js";
import { readTextArguments } from "../utils/arguments.util.js";
import type {
    RedactSecretsArgumentsType,
    SecretKindType,
    SecretReplacementType,
} from "./redact-secrets.type.js";

type SecretMatchType = {
    start: number;
    end: number;
    kind: SecretKindType;
    matched: string;
};

/**
 * Replaces API keys, tokens and private keys in text before it is logged
 * or sent to a model.
 *
 * The call takes the bare text or one arguments object. Only a secret
 * identified by its own shape is replaced: a known prefix, a fixed length
 * or a PEM private-key block. Ordinary text is left unchanged. Matches
 * that overlap keep the earliest, then the longest. The default
 * replacement is `[REDACTED]`. Nothing throws and no input is mutated.
 *
 * @example
 * redactSecrets("token ghp_abcdefghijklmnopqrstuvwxyz1234567890")
 * // "token [REDACTED]"
 * redactSecrets({ text: "no secret here" }) // "no secret here"
 * @see {@link maskString} Masks the middle of text.
 * @see {@link maskEmail} Masks the local part of an email address.
 */
export function redactSecrets(
    input: string | RedactSecretsArgumentsType,
): string {
    const { text, replacement = "[REDACTED]" } =
        readTextArguments<RedactSecretsArgumentsType>(input);
    const matches = collectSecretMatches(text);
    if (matches.length === 0) return text;

    let result = "";
    let cursor = 0;
    for (const match of matches) {
        result += text.slice(cursor, match.start);
        result += writeReplacement(replacement, match.kind, match.matched);
        cursor = match.end;
    }

    return result + text.slice(cursor);
}

/** Every non-overlapping secret match, left to right. */
function collectSecretMatches(text: string): SecretMatchType[] {
    const found = [...findPrivateKeyMatches(text), ...findPatternMatches(text)];
    found.sort((first, second) =>
        first.start === second.start
            ? second.end - first.end
            : first.start - second.start,
    );

    const kept: SecretMatchType[] = [];
    let occupiedUntil = 0;
    for (const match of found) {
        if (match.start < occupiedUntil) continue;
        kept.push(match);
        occupiedUntil = match.end;
    }

    return kept;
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
            matches.push({
                start: match.index,
                end: match.index + match[0].length,
                kind: pattern.kind as SecretKindType,
                matched: match[0],
            });
            if (match[0].length === 0) {
                pattern.expression.lastIndex += 1;
            }
            match = pattern.expression.exec(text);
        }
    }

    return matches;
}

/** The replacement text for one match. */
function writeReplacement(
    replacement: string | SecretReplacementType,
    kind: SecretKindType,
    matched: string,
): string {
    return typeof replacement === "function"
        ? replacement(kind, matched)
        : replacement;
}
