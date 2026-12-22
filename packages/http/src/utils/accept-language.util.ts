import type { AcceptLanguageEntryType } from "../parse-accept-language/parse-accept-language.type.js";

/**
 * Reads an `Accept-Language` header. When `keepZero` is `true`, `q=0`
 * entries are kept so a negotiation can exclude those tags.
 */
export function readAcceptLanguage(
    header: string,
    keepZero: boolean,
): AcceptLanguageEntryType[] {
    const entries: (AcceptLanguageEntryType & { order: number })[] = [];
    let index = 0;
    let order = 0;
    while (index < header.length) {
        index = skipAcceptSpace(header, index);
        if (index >= header.length) break;
        if (header.charAt(index) === ",") {
            index += 1;
            continue;
        }

        const start = index;
        while (index < header.length && header.charAt(index) !== ",") {
            index += 1;
        }
        const entry = readLanguageEntry(header.slice(start, index), keepZero);
        if (entry !== undefined) {
            entries.push({ ...entry, order });
            order += 1;
        }
        if (header.charAt(index) === ",") index += 1;
    }

    entries.sort((first, second) => {
        if (second.quality !== first.quality) {
            return second.quality - first.quality;
        }

        return first.order - second.order;
    });

    return entries.map(({ tag, quality }) => ({ tag, quality }));
}

/** One range, or `undefined` when it is malformed or dropped. */
function readLanguageEntry(
    part: string,
    keepZero: boolean,
): AcceptLanguageEntryType | undefined {
    const trimmed = trimAccept(part);
    if (trimmed.length === 0) return undefined;

    let tag = trimmed;
    let quality = 1;
    const qualityAt = indexOfQuality(trimmed);
    if (qualityAt === -2) return undefined;
    if (qualityAt !== -1) {
        tag = trimAccept(trimmed.slice(0, qualityAt));
        const equals = trimmed.indexOf("=", qualityAt);
        const parsed = readQuality(trimAccept(trimmed.slice(equals + 1)));
        if (parsed === undefined) return undefined;
        quality = parsed;
    }

    if (!isLanguageTag(tag)) return undefined;
    if (quality === 0 && !keepZero) return undefined;

    return { tag, quality };
}

/** Index of the `;` before `q=`, `-1` when there is no `q`, or `-2` for another parameter. */
function indexOfQuality(part: string): number {
    for (let index = 0; index < part.length; index += 1) {
        if (part.charAt(index) !== ";") continue;
        let cursor = index + 1;
        while (cursor < part.length && isAcceptSpace(part.charAt(cursor))) {
            cursor += 1;
        }
        if (part.charAt(cursor) === "q" || part.charAt(cursor) === "Q") {
            cursor += 1;
            while (cursor < part.length && isAcceptSpace(part.charAt(cursor))) {
                cursor += 1;
            }
            if (part.charAt(cursor) === "=") return index;
        }

        return -2;
    }

    return -1;
}

/** A quality in 0..1 with at most three decimals, or `undefined`. */
function readQuality(text: string): number | undefined {
    if (text === "0" || text === "1") return Number(text);
    if (text.length < 2 || text.charAt(1) !== ".") return undefined;
    if (text.charAt(0) !== "0" && text.charAt(0) !== "1") return undefined;
    const fraction = text.slice(2);
    // RFC 7231 allows `0.` and `1.` with no digits after the dot.
    if (fraction.length > 3) return undefined;
    for (let index = 0; index < fraction.length; index += 1) {
        const character = fraction.charAt(index);
        if (character < "0" || character > "9") return undefined;
        if (text.charAt(0) === "1" && character !== "0") return undefined;
    }

    return Number(fraction.length === 0 ? text.charAt(0) : text);
}

/** Whether `tag` is `*` or an RFC 7231 language range. */
function isLanguageTag(tag: string): boolean {
    if (tag === "*") return true;
    if (tag.length === 0) return false;

    let part = 0;
    let length = 0;
    let start = 0;
    for (let index = 0; index <= tag.length; index += 1) {
        const character = index < tag.length ? tag.charAt(index) : "-";
        if (character !== "-") {
            if (part === 0) {
                if (!isLetter(character)) return false;
            } else if (!isLetter(character) && !isDigit(character)) {
                return false;
            }
            length += 1;
            continue;
        }
        if (length === 0 || length > 8) return false;
        if (part === 0 && !isAllLetters(tag.slice(start, index))) return false;
        part += 1;
        length = 0;
        start = index + 1;
    }

    return part > 0;
}

/** Whether every character of `text` is an ASCII letter. */
function isAllLetters(text: string): boolean {
    if (text.length === 0) return false;
    for (let index = 0; index < text.length; index += 1) {
        if (!isLetter(text.charAt(index))) return false;
    }

    return true;
}

/** Whether `character` is an ASCII letter. */
function isLetter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z")
    );
}

/** Whether `character` is an ASCII digit. */
function isDigit(character: string): boolean {
    return character >= "0" && character <= "9";
}

/** Trims HTTP optional whitespace. */
function trimAccept(text: string): string {
    let start = 0;
    let end = text.length;
    while (start < end && isAcceptSpace(text.charAt(start))) start += 1;
    while (end > start && isAcceptSpace(text.charAt(end - 1))) end -= 1;

    return text.slice(start, end);
}

/** Index of the next non-space. */
function skipAcceptSpace(header: string, start: number): number {
    let index = start;
    while (index < header.length && isAcceptSpace(header.charAt(index))) {
        index += 1;
    }

    return index;
}

/** Whether `character` is HTTP optional whitespace. */
function isAcceptSpace(character: string): boolean {
    return character === " " || character === "\t";
}
