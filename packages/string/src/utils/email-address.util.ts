import { countUnits } from "../utils/units.util.js";

const maximumAddressLength = 254;
const maximumLocalLength = 64;
const maximumLabelLength = 63;
const letterExpression = /^\p{L}$/u;
const numberExpression = /^\p{N}$/u;
const markExpression = /^\p{M}$/u;
const localCharacterExpression = /^[\p{L}\p{M}\p{N}!#$%&'*+/=?^_`{|}~.-]$/u;

/** A half-open span of one email address, in UTF-16 code units. */
export type EmailSpanType = {
    /** Index of the first code unit. */
    start: number;
    /** Index after the last code unit. */
    end: number;
};

/**
 * Finds the email addresses of `text`, in order and without overlap.
 *
 * An address whose domain goes on with letters that cannot be in it, as
 * `ün.de` does after `ada@web.gr`, is left out rather than cut short.
 *
 * @example
 * findEmailSpans("a@b.co!") // [{ start: 0, end: 6 }]
 */
export function findEmailSpans(text: string): EmailSpanType[] {
    const spans: EmailSpanType[] = [];
    const findClosingMark = createClosingMarkFinder(text);
    let previousEnd = 0;
    let atIndex = text.indexOf("@");
    while (atIndex !== -1) {
        const localStart = findLocalPartStart({
            text,
            atIndex,
            minimum: previousEnd,
        });
        const end = findDomainEnd({ text, atIndex });
        const start = skipOpeningMarks({
            text,
            start: localStart,
            atIndex,
            end,
            findClosingMark,
        });
        if (matchesEmail(text.slice(start, end)) && !isCutShort(text, end)) {
            spans.push({ start, end });
        }

        previousEnd = end;
        atIndex = text.indexOf("@", end);
    }

    return spans;
}

/** Index where the local part before `atIndex` starts. */
function findLocalPartStart({
    text,
    atIndex,
    minimum,
}: {
    text: string;
    atIndex: number;
    minimum: number;
}): number {
    let start = atIndex;
    while (start > minimum) {
        const character = Array.from(
            text.slice(Math.max(minimum, start - 2), start),
        ).at(-1) as string;
        if (!localCharacterExpression.test(character)) break;

        start -= character.length;
    }

    return start;
}

/**
 * Index after the marks that wrap or open the address rather than belong to
 * it: quotes, dots, slashes, `{`, `|`, a run of `**`, `__` or `~~`, and one
 * `*` or `_` that closes later on the same line.
 */
function skipOpeningMarks({
    text,
    start,
    atIndex,
    end,
    findClosingMark,
}: {
    text: string;
    start: number;
    atIndex: number;
    end: number;
    findClosingMark: (mark: string, from: number) => boolean;
}): number {
    let index = start;
    while (index < atIndex) {
        const character = text.charAt(index);
        if ("'`./{|".includes(character)) {
            index += 1;
            continue;
        }
        if (!"*_~".includes(character)) break;

        let next = index + 1;
        while (text.charAt(next) === character) next += 1;
        const isRun = next > index + 1;
        if (!isRun && (character === "~" || !findClosingMark(character, end))) {
            break;
        }
        index = next;
    }

    return index;
}

/**
 * Gives a function that says whether a `*` or `_` closes at or after an
 * index on the same line: one that follows a visible character and that no
 * letter or number follows. The indexes it is asked for only grow, and each
 * answer is kept until they pass it, so the text is read once for each mark.
 */
function createClosingMarkFinder(
    text: string,
): (mark: string, from: number) => boolean {
    const found = new Map<string, { at: number; isClosing: boolean }>();

    return (mark, from) => {
        let last = found.get(mark);
        if (last === undefined || last.at < from) {
            last = readToClosingMark(text, mark, from);
            found.set(mark, last);
        }

        return last.isClosing;
    };
}

/** Where the next closing `mark` or the end of the line is. */
function readToClosingMark(
    text: string,
    mark: string,
    from: number,
): { at: number; isClosing: boolean } {
    let at = from;
    for (; at < text.length; at += 1) {
        const character = text.charAt(at);
        if (character === "\n" || character === "\r") break;
        if (
            character === mark &&
            !/\s/u.test(text.charAt(at - 1)) &&
            !/^[\p{L}\p{N}]/u.test(text.slice(at + 1, at + 3))
        ) {
            return { at, isClosing: true };
        }
    }

    return { at, isClosing: false };
}

/**
 * Index after the domain that follows `atIndex`, without trailing dots
 * and hyphens.
 */
function findDomainEnd({
    text,
    atIndex,
}: {
    text: string;
    atIndex: number;
}): number {
    let end = atIndex + 1;
    while (isDomainScanCharacter(text.charAt(end))) end += 1;
    while (end > atIndex + 1 && isDotOrHyphen(text.charAt(end - 1))) end -= 1;

    return end;
}

/** Whether `character` is an ASCII letter or digit. */
function isAsciiLetterOrDigit(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9")
    );
}

/** Whether `character` may continue a scanned domain. */
function isDomainScanCharacter(character: string): boolean {
    return isAsciiLetterOrDigit(character) || isDotOrHyphen(character);
}

/** Whether `character` is a dot or a hyphen. */
function isDotOrHyphen(character: string): boolean {
    return character === "." || character === "-";
}

/**
 * Whether `text` is one practical email address: a dotted local part of
 * letters, numbers and atom punctuation, an `@`, and an ASCII domain that
 * ends with a top-level label. The local part is at most 64 graphemes and
 * the address at most 254, so a letter counts once however it is written.
 *
 * @example
 * matchesEmail("ada@example.com") // true
 * matchesEmail("ada@localhost") // false
 */
function matchesEmail(text: string): boolean {
    const atIndex = text.indexOf("@");
    if (atIndex <= 0 || atIndex !== text.lastIndexOf("@")) return false;

    const localPart = text.slice(0, atIndex);
    const domain = text.slice(atIndex + 1);
    const localLength = countUnits(localPart);
    if (localLength > maximumLocalLength) return false;
    if (localLength + 1 + domain.length > maximumAddressLength) return false;
    if (!matchesLocalPart(localPart)) return false;

    return matchesDomain(domain);
}

/**
 * Whether `localPart` is a dotted run of atom characters. A combining mark
 * may follow another character of its run, so a decomposed letter counts.
 */
function matchesLocalPart(localPart: string): boolean {
    if (
        localPart.startsWith(".") ||
        localPart.endsWith(".") ||
        localPart.includes("..")
    ) {
        return false;
    }

    for (const atom of localPart.split(".")) {
        let isFirst = true;
        for (const character of atom) {
            const isAccepted =
                isLocalAtom(character) ||
                (!isFirst && markExpression.test(character));
            if (!isAccepted) return false;

            isFirst = false;
        }
    }

    return true;
}

/** Whether `character` may appear in a local-part atom. */
function isLocalAtom(character: string): boolean {
    if (character.length === 1 && isAsciiAtom(character.charCodeAt(0))) {
        return true;
    }

    return letterExpression.test(character) || numberExpression.test(character);
}

/** Whether `code` is an ASCII local-part atom character. */
function isAsciiAtom(code: number): boolean {
    if (isAsciiLetterOrDigitCode(code)) return true;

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

/**
 * Whether `domain` is ASCII hostname labels joined by dots, ending with a
 * top-level label. The address limit of 254 characters keeps the domain
 * within the 253 that DNS allows.
 */
function matchesDomain(domain: string): boolean {
    const labels = domain.split(".");
    if (labels.length < 2) return false;

    for (const [index, label] of labels.entries()) {
        const isAccepted =
            index === labels.length - 1
                ? isTopLevelLabel(label)
                : isHostnameLabel(label);
        if (!isAccepted) return false;
    }

    return true;
}

/**
 * Whether `label` is 1 to 63 characters with no hyphen at either end. The
 * scan that finds the domain keeps only ASCII letters, digits, dots and
 * hyphens, so the characters between the ends need no check.
 */
function isHostnameLabel(label: string): boolean {
    if (label.length === 0 || label.length > maximumLabelLength) return false;

    return !label.startsWith("-") && !label.endsWith("-");
}

/**
 * Whether `label` is a top-level label: two or more ASCII letters, or a
 * punycode label that starts with `xn--`.
 */
function isTopLevelLabel(label: string): boolean {
    if (!isHostnameLabel(label)) return false;
    if (label.length >= 6 && label.slice(0, 4).toLowerCase() === "xn--") {
        return true;
    }
    if (label.length < 2) return false;

    for (let index = 0; index < label.length; index += 1) {
        if (!isAsciiLetterCode(label.charCodeAt(index))) return false;
    }

    return true;
}

/** Whether `code` is `A-Z` or `a-z`. */
function isAsciiLetterCode(code: number): boolean {
    return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

/** Whether `code` is `A-Z`, `a-z` or `0-9`. */
function isAsciiLetterOrDigitCode(code: number): boolean {
    return isAsciiLetterCode(code) || (code >= 48 && code <= 57);
}

/**
 * Whether the domain of an address goes on at `end`. Other scripts may
 * follow at once, as in Korean text.
 */
function isCutShort(text: string, end: number): boolean {
    return /^(?:[.-]+\p{L}|[\p{Script=Latin}\p{M}])/u.test(text.slice(end));
}
