import { readPhoneCharacter } from "../utils/phone-character.util.js";
import {
    readPhoneNumber,
    type ReadPhoneNumberType,
} from "../utils/phone-number.util.js";
import type {
    FindPhoneNumbersArgumentsType,
    PhoneNumberMatchType,
} from "./find-phone-numbers.type.js";

/** Clock times, such as `10:30`, whose colon is never inside a number. */
const timePattern = /(?<!\d)\d{1,2}(?::\d{2})+(?!\d)/g;

/**
 * Figures that are no telephone number, unless they follow a `+`: dates,
 * amounts and IPv4 addresses. A part of an address with a leading zero is not
 * one, as in `022.123.45.67`.
 */
const otherFigurePatterns = [
    // 2024-01-05 and 2024/01/05
    /(?<!\d)(?:19|20)\d\d([-/])(?:0[1-9]|1[0-2])\1(?:0[1-9]|[12]\d|3[01])(?!\d)/g,
    // 05-01-2024
    /(?<!\d|\d-)(?:0?[1-9]|[12]\d|3[01])-(?:0?[1-9]|1[0-2])-(?:19|20)\d\d(?!-?\d)/g,
    // 05/01, 5/1/24 and 05/01/2024
    /(?<![\d/])\d{1,2}\/\d{1,2}(?:\/(?:\d{4}|\d{2}))?(?![\d/])/g,
    // 05.01.2024, 5.1.24 and 2024.01.05
    /(?<!\d|\d\.)(?:(?:0?[1-9]|[12]\d|3[01])\.(?:0?[1-9]|1[0-2])\.(?:(?:19|20)\d\d|\d\d)|(?:19|20)\d\d\.(?:0?[1-9]|1[0-2])\.(?:0?[1-9]|[12]\d|3[01]))(?!\.?\d)/g,
    // 1.299.999,00 and 1 299,50
    /(?<!\d|\d[. ])[1-9]\d{0,2}(?:[. \u00a0]\d{3})+,\d{2}(?!\d)/g,
    // 30123456,00
    /(?<![\d,])\d+,\d{2}(?!\d|,\d)/g,
    // 1,299.50
    /(?<![\d,.])[1-9]\d{0,2}(?:,\d{3})+\.\d{2}(?!\d)/g,
    // 192.168.100.200
    /(?<!\d|\d\.)(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?!\.?\d)/g,
];

/** A `+` and what follows it up to the end of the number. */
const plusStretchPattern = /(?<!\d)\+[\d()./ \u200b-]*/g;

/** Marks that take no room on screen, such as the direction marks. */
const invisiblePattern =
    /[\u00ad\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069]/g;

/** What stands between two numbers and not inside one. */
const betweenNumbersPattern =
    / \u200b*[-/]\u200b* |\.\u200b* | \u200b* [ \u200b]*/g;

/** A second number that starts with `+` right after the first. */
const nextPlusPattern = /([\d)]\u200b*)[ ./-](?=\u200b*\(?\u200b*\+)/g;

/** A stretch that can hold one number. */
const candidatePattern = /[\d+()./ \u200b-]+/g;

/** A part of a stretch that a space or an opening bracket sets apart. */
const partPattern = /\(+[^ (\u200b]*|[^ (\u200b]+/g;

/** No number with its dialling prefix has more digits than this. */
const mostDigits = 22;

/** A letter, digit or sign that makes the digits after it part of something else. */
const gluedBeforePattern =
    /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{N}\p{Sc}_@]$/u;

/** The same after the digits. An extension such as `x12` may follow. */
const gluedAfterPattern =
    /^(?!(?:x|ext)\.? ?\d)[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{N}_@%]/iu;

/**
 * Finds the telephone numbers in a text, such as a message or a signature.
 *
 * Every match is a number `isPhoneNumber` accepts, so national numbers need
 * `countries`. It reads the same punctuation and digits as `isPhoneNumber`. A
 * tab, a line break, a comma, two spaces, a spaced dash or slash and a dot
 * before a space end a number. When a
 * stretch of digits is not a number as a whole, a number inside it is found if
 * it starts with `+` or has its area code in brackets, or has a dash or a dot
 * and either a leading `0` or a second separator. So `201-555-0123 24 hours`
 * has a match, and a card number in groups has none. Where a country's numbers
 * vary in length, a figure after a number can be read as its last digits, as in
 * `030 123456 24 hours` for `DE`.
 *
 * These figures are not read as a number: clock times such as `10:30`; dates
 * such as `2024-01-05`, `2024/01/05`, `05-01-2024`, `05.01.2024`, `05/01/2024`
 * and `12/05`; amounts such as `1.299,00`, `30123456,00` and `1,299.50`; and
 * IPv4 addresses. After a `+` only clock times are set apart this way. Other
 * figures, such as a date written with spaces or a range of years, can look
 * like a number. Digits that are part of something longer are not a match,
 * such as a card number or a code joined to letters. Digits that fit a plan can
 * still mean something else, such as an order number, so treat a match without
 * `+` as likely rather than certain.
 *
 * @returns The numbers in the order of the text, or `[]`.
 * @example
 * findPhoneNumbers({ text: "Call +44 20 7946 0958." }) // [{ text: "+44 20 7946 0958", e164: "+442079460958", start: 5, end: 21 }]
 * findPhoneNumbers({ text: "Desk: (201) 555-0123", countries: ["US"] }) // [{ text: "(201) 555-0123", e164: "+12015550123", start: 6, end: 20 }]
 * findPhoneNumbers({ text: "Desk: (201) 555-0123" }) // []
 * @see {@link isPhoneNumber} Checks one telephone number.
 * @see {@link parsePhoneNumber} Gives the country and line type of a match.
 */
export function findPhoneNumbers(
    findPhoneNumbersArguments: FindPhoneNumbersArgumentsType,
): PhoneNumberMatchType[] {
    const { text, countries = [] } = findPhoneNumbersArguments;
    const { plain, held } = simplifyText(text);
    const matches: PhoneNumberMatchType[] = [];
    for (const candidate of plain.matchAll(candidatePattern)) {
        const start = candidate.index;
        const stretch = { text, plain, held, countries, start };
        const whole = readMatch({
            ...stretch,
            end: start + candidate[0].length,
        });
        if (whole !== undefined) matches.push(whole);
        else findInParts({ ...stretch, stretch: candidate[0], matches });
    }

    return matches;
}

/**
 * The text with every phone character in its plain form and a line break
 * wherever a number must end. Positions stay the same. A figure after a `+`
 * stays in the text, and `held` marks its first character with 1 and the rest
 * with 2.
 */
function simplifyText(text: string): { plain: string; held: Uint8Array } {
    const characters = new Array<string>(text.length);
    for (let index = 0; index < text.length; index += 1) {
        characters[index] = simplifyCharacter(text, index);
    }
    const split = characters
        .join("")
        .replace(timePattern, (found) => "\n".repeat(found.length))
        .replace(betweenNumbersPattern, (found) => "\n".repeat(found.length))
        .replace(nextPlusPattern, "$1\n");

    return setOtherFiguresApart(split);
}

/** Breaks the text at dates, amounts and addresses, or holds those after a `+`. */
function setOtherFiguresApart(split: string): {
    plain: string;
    held: Uint8Array;
} {
    const afterPlus = new Uint8Array(split.length);
    for (const { 0: found, index } of split.matchAll(plusStretchPattern)) {
        afterPlus.fill(1, index, index + found.length);
    }

    const characters = split.split("");
    const held = new Uint8Array(split.length);
    for (const pattern of otherFigurePatterns) {
        for (const { 0: found, index } of split.matchAll(pattern)) {
            const end = index + found.length;
            if (afterPlus[index] === 1) {
                if (held[index] === 0) held[index] = 1;
                held.fill(2, index + 1, end);
            } else {
                characters.fill("\n", index, end);
            }
        }
    }

    return { plain: characters.join(""), held };
}

/** One code unit of `simplifyText`. Separators keep their shape. */
function simplifyCharacter(text: string, index: number): string {
    const character = text.charAt(index);
    if (character.search(invisiblePattern) === 0) return "\u200b";
    const plain = readPhoneCharacter(text, index);
    if (plain !== " ") return plain ?? character;
    if (character === "\t") return "\n";
    if (/[-\u2010-\u2015\u2212\uff0d]/.test(character)) return "-";
    if (character === "/" || character === "\uff0f") return "/";
    if (character === "." || character === "\uff0e") return ".";
    if (character === "(" || character === "\uff08") return "(";
    if (character === ")" || character === "\uff09") return ")";

    return " ";
}

/** The number that the stretch from `start` to `end` holds, when it is one. */
function readMatch({
    text,
    plain,
    held,
    countries,
    start: from,
    end: to,
}: {
    text: string;
    plain: string;
    held: Uint8Array;
    countries: readonly string[];
    start: number;
    end: number;
}): PhoneNumberMatchType | undefined {
    const range = trimCandidate(plain.slice(from, to));
    if (range === undefined) return undefined;

    const start = from + range.start;
    const end = from + range.end;
    const before = text.slice(Math.max(0, start - 6), start);
    if (gluedBeforePattern.test(before.replace(invisiblePattern, ""))) {
        return undefined;
    }
    const after = text.slice(end, end + 10);
    if (gluedAfterPattern.test(after.replace(invisiblePattern, ""))) {
        return undefined;
    }

    if (!hasPairedBrackets(plain.slice(start, end))) return undefined;

    // No number stops inside a date, and only a `+` number may hold one.
    if (held[end] === 2) return undefined;
    const hasPlus = startsWithPlus(plain.slice(start, end));
    if (!hasPlus && held.subarray(start, end).some((mark) => mark !== 0)) {
        return undefined;
    }

    const number = readCandidate(plain.slice(start, end), countries);
    if (number === undefined) return undefined;

    return {
        text: text.slice(start, end),
        e164: `+${number.callingCode}${number.national}`,
        start,
        end,
    };
}

/**
 * Adds the numbers inside a stretch that is not one number, such as a number
 * with a room number before it. The longest run of parts wins.
 */
function findInParts({
    text,
    plain,
    held,
    countries,
    start,
    stretch,
    matches,
}: {
    text: string;
    plain: string;
    held: Uint8Array;
    countries: readonly string[];
    start: number;
    stretch: string;
    matches: PhoneNumberMatchType[];
}): void {
    const parts = [...stretch.matchAll(partPattern)];
    const digitCounts = parts.map(([part]) => part.replace(/\D/g, "").length);
    for (let first = 0; first < parts.length; first += 1) {
        // A number starts with a digit, a `+` or a bracket around one.
        if (!/[\d+(]/.test(parts[first]![0])) continue;

        let last = first - 1;
        for (
            let digits = 0;
            last + 1 < Math.min(parts.length, first + mostDigits);
            last += 1
        ) {
            digits += digitCounts[last + 1]!;
            if (digits > mostDigits) break;
        }
        for (; last >= first; last -= 1) {
            // A part without digits adds nothing to the end of a number.
            if (digitCounts[last] === 0) continue;

            const from = parts[first]!.index;
            const to = parts[last]!.index + parts[last]![0].length;
            const run = stretch.slice(from, to);
            if (!isWrittenAsNumber(run)) continue;

            const match = readMatch({
                text,
                plain,
                held,
                countries,
                start: start + from,
                end: start + to,
            });
            if (match === undefined) continue;

            matches.push(match);
            first = last;
            break;
        }
    }
}

/**
 * Whether digits are written as a telephone number and not as other figures:
 * a card number in groups has no `+`, brackets, dashes or dots.
 */
function isWrittenAsNumber(run: string): boolean {
    if (/^\(*\+|^\(\d+\)/.test(run)) return true;
    if (!/\d[.-]\d/.test(run)) return false;

    return run.startsWith("0") || run.split(/[ .\-\u200b]+/).length > 2;
}

/** Where the number starts and ends inside a candidate, without loose marks. */
function trimCandidate(
    candidate: string,
): { start: number; end: number } | undefined {
    let start = candidate.search(/[\d+(]/);
    // A short number with only a closing bracket numbers a list, as in `1) `.
    const listNumber = candidate.includes(")")
        ? /^[ \u200b]*\d{1,3}\)/.exec(candidate)
        : null;
    if (listNumber !== null) {
        const length = listNumber[0].length;
        const next = candidate.slice(length).search(/[\d+(]/);
        start = next === -1 ? -1 : length + next;
    }
    let end = candidate.length;
    while (end > 0 && !/\d/.test(candidate.charAt(end - 1))) end -= 1;
    if (start === -1 || start >= end) return undefined;

    // A bracket that opens around the number is not part of it.
    if (!candidate.includes("(")) return { start, end };
    const open = candidate.slice(start, end).split("(").length;
    const closed = candidate.slice(start, end).split(")").length;
    for (let extra = open - closed; extra > 0; extra -= 1) {
        if (candidate.charAt(start) !== "(") break;
        start += 1;
        while (/[ \u200b]/.test(candidate.charAt(start))) start += 1;
    }

    return { start, end };
}

/** Whether every bracket of the text has its partner, in the right order. */
function hasPairedBrackets(text: string): boolean {
    let open = 0;
    for (const bracket of text.replace(/[^()\uff08\uff09]/g, "")) {
        open += bracket === "(" || bracket === "\uff08" ? 1 : -1;
        if (open < 0) return false;
    }

    return open === 0;
}

/** The candidate as a number: with `+` as it is, else in the first country that accepts it. */
function readCandidate(
    candidate: string,
    countries: readonly string[],
): ReadPhoneNumberType | undefined {
    if (startsWithPlus(candidate)) {
        return readPhoneNumber(candidate, undefined);
    }

    for (const country of countries) {
        const number = readPhoneNumber(candidate, country);
        if (number !== undefined) return number;
    }

    return undefined;
}

/** Whether a number starts with `+`, which gives its country. */
function startsWithPlus(candidate: string): boolean {
    return /^[ (\u200b]*\+/.test(candidate);
}
