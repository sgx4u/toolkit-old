import type { RedactTextArgumentsType } from "../redact-text/redact-text.type.js";
import type {
    RedactionFindingType,
    RedactionRangeType,
    RedactionVaultType,
} from "../types/redaction.type.js";
import { builtInFinders } from "./detector.util.js";

/** The options that say what to find and what to write instead. */
export type RedactionOptionsType = Omit<
    RedactTextArgumentsType,
    "text" | "vault"
>;

/** One value found in a text. */
export type RedactionSpanType = RedactionRangeType & { kind: string };

/**
 * Finds every value, left to right. Of values that overlap, the earliest,
 * then the longest, is kept. A no-break or typographic space counts as a
 * space for the built-in kinds.
 *
 * @example
 * findSpans("a@b.co", {}) // [{ kind: "email", start: 0, end: 6 }]
 */
export function findSpans(
    text: string,
    options: RedactionOptionsType,
): RedactionSpanType[] {
    const {
        kinds = Object.keys(builtInFinders) as (keyof typeof builtInFinders)[],
        detectors = [],
        phoneCountries = [],
    } = options;
    const finders = [
        ...Object.entries(builtInFinders)
            .filter(([kind]) => (kinds as string[]).includes(kind))
            .map(([kind, find]) => ({
                kind,
                find: (input: string) => find(input, phoneCountries),
                isBuiltIn: true,
            })),
        ...detectors.map(({ kind, find }) => ({
            kind,
            find,
            isBuiltIn: false,
        })),
    ];

    // One space stands for another, so every index stays an index into `text`.
    const spaced = text.replace(/[\u00a0\u2000-\u200a\u202f]/g, " ");
    const isFindingSecrets = (kinds as string[]).includes("secret");

    const found: RedactionSpanType[] = [];
    for (const { kind, find, isBuiltIn } of finders) {
        for (const { start, end } of find(isBuiltIn ? spaced : text)) {
            // `password@host` in a URL is not an address; the secret kind
            // hides the password.
            const isUserInformation =
                isBuiltIn &&
                isFindingSecrets &&
                (kind === "email" || kind === "upiId") &&
                isUrlUserInformation(text, start, end);
            if (isInside(start, end, text.length) && !isUserInformation) {
                found.push({ kind, start, end });
            }
        }
    }
    found.sort(
        (first, second) => first.start - second.start || second.end - first.end,
    );

    let occupiedUntil = 0;
    return found.filter((span) => {
        if (span.start < occupiedUntil) return false;
        occupiedUntil = span.end;
        return true;
    });
}

/**
 * Creates the function that writes spans out of a text, and the vault it
 * fills. It keeps the numbering, so one value gets one placeholder across
 * several texts.
 *
 * @example
 * createSpanWriter({}).vault // {}
 */
export function createSpanWriter({
    replacement,
    vault: previous = {},
}: Pick<RedactTextArgumentsType, "replacement" | "vault">): {
    vault: RedactionVaultType;
    write: (
        text: string,
        spans: RedactionSpanType[],
        from?: number,
        to?: number,
    ) => { text: string; findings: RedactionFindingType[] };
} {
    const vault: RedactionVaultType = { ...previous };
    const placeholdersByValue = new Map<string, string>();
    const lastNumbers = new Map<string, number>();
    for (const [placeholder, value] of Object.entries(vault)) {
        const suffix = /_(\d{1,15})\]$/.exec(placeholder);
        if (suffix === null) continue;
        const label = placeholder.slice(1, suffix.index);
        placeholdersByValue.set(`${label}\n${value}`, placeholder);
        const number = Number(suffix[1]);
        lastNumbers.set(
            label,
            Math.max(number, lastNumbers.get(label) ?? number),
        );
    }

    /** The placeholder of a value, made and stored on its first use. */
    function readPlaceholder(
        kind: string,
        value: string,
        taken: Set<string>,
    ): string {
        // A word starts at a capital after a small letter or a digit, and at
        // the last capital of an acronym: `APIKey` is `API_KEY`.
        const label = kind
            .replace(/[[\]]/g, "")
            .replace(/([a-z\d])(?=[A-Z])|([A-Z])(?=[A-Z][a-z])/g, "$1$2_")
            .toUpperCase();
        const key = `${label}\n${value}`;
        const known = placeholdersByValue.get(key);
        if (known !== undefined) return known;

        let number = lastNumbers.get(label) ?? 0;
        let placeholder: string;
        do {
            number += 1;
            placeholder = `[${label}_${number}]`;
        } while (taken.has(placeholder) || Object.hasOwn(vault, placeholder));
        lastNumbers.set(label, number);
        placeholdersByValue.set(key, placeholder);
        vault[placeholder] = value;

        return placeholder;
    }

    return {
        vault,
        write: (text, spans, from = 0, to = text.length) => {
            // A placeholder the text already holds is never given to a value.
            const taken = new Set<string>(text.match(/\[[^[\]]{1,100}\]/g));
            const findings: RedactionFindingType[] = [];
            let written = "";
            let cursor = from;
            for (const { kind, start, end } of spans) {
                const value = text.slice(start, end);
                let substitute: string;
                if (replacement === undefined) {
                    substitute = readPlaceholder(kind, value, taken);
                } else if (typeof replacement === "string") {
                    substitute = replacement;
                } else {
                    substitute = replacement(kind, value);
                }
                written += text.slice(cursor, start) + substitute;
                cursor = end;
                findings.push({ kind, start, end, replacement: substitute });
            }

            return { text: written + text.slice(cursor, to), findings };
        },
    };
}

/**
 * Whether a `name@host` match is the end of the user information of a URL,
 * as in `scheme://user:password@host`.
 */
function isUrlUserInformation(
    text: string,
    start: number,
    end: number,
): boolean {
    // The longest scheme separator, user name and colon before a password.
    const before = text.slice(Math.max(0, start - 520), start);
    // A user name holds no list or query separator, so an address after a URL
    // is not taken for part of it. A password may hold one.
    if (!/:\/\/[^\s/?#"'<>:,;|()[\]{}&=]*(?::[^\s/?#"'<>]*)?$/.test(before)) {
        return false;
    }

    // A later `@` means the match is the user name, which may be an address.
    return !/^[^\s/?#"'<>]{0,512}@/.test(text.slice(end, end + 513));
}

/** Whether a caller's range names at least one character of the text. */
function isInside(start: number, end: number, length: number): boolean {
    return (
        Number.isInteger(start) &&
        Number.isInteger(end) &&
        start >= 0 &&
        start < end &&
        end <= length
    );
}
