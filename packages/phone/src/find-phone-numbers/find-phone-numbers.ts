import { readPhoneCharacter } from "../utils/phone-character.util.js";
import {
    readPhoneNumber,
    type ReadPhoneNumberType,
} from "../utils/phone-number.util.js";
import type {
    FindPhoneNumbersArgumentsType,
    PhoneNumberMatchType,
} from "./find-phone-numbers.type.js";

/** Clock times and dates, whose digits are no part of a phone number. */
const timeOrDatePattern =
    /(?<!\d)(?:\d{1,2}(?::\d{2})+|\d{4}-\d{2}-\d{2}|(?<![\d/])\d{1,2}\/\d{1,2}(?:\/(?:\d{4}|\d{2}))?(?![\d/]))(?!\d)/g;

/** What stands between two numbers and not inside one. */
const betweenNumbersPattern = / [-/] |\. | {2,}/g;

/** A second number that starts with `+` right after the first. */
const nextPlusPattern = /([\d)])[ ./-](?=\(?\+)/g;

/** A stretch that can hold one number. */
const candidatePattern = /[\d+()./ -]+/g;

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
 * before a space end a number. Digits
 * that are part of something longer are not a match, such as a card number or
 * a code joined to letters. Digits that fit a plan can still mean something
 * else, such as an order number, so treat a match without `+` as likely rather
 * than certain.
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
    const plain = simplifyText(text);
    const matches: PhoneNumberMatchType[] = [];
    for (const candidate of plain.matchAll(candidatePattern)) {
        const range = trimCandidate(candidate[0]);
        if (range === undefined) continue;

        const start = candidate.index + range.start;
        const end = candidate.index + range.end;
        if (
            gluedBeforePattern.test(text.slice(Math.max(0, start - 2), start))
        ) {
            continue;
        }
        if (gluedAfterPattern.test(text.slice(end, end + 6))) continue;

        const number = readCandidate(plain.slice(start, end), countries);
        if (number === undefined) continue;

        matches.push({
            text: text.slice(start, end),
            e164: `+${number.callingCode}${number.national}`,
            start,
            end,
        });
    }

    return matches;
}

/**
 * The text with every phone character in its plain form and a line break
 * wherever a number must end. Positions stay the same.
 */
function simplifyText(text: string): string {
    const characters = new Array<string>(text.length);
    for (let index = 0; index < text.length; index += 1) {
        characters[index] = simplifyCharacter(text, index);
    }

    return characters
        .join("")
        .replace(timeOrDatePattern, (found) => "\n".repeat(found.length))
        .replace(betweenNumbersPattern, (found) => "\n".repeat(found.length))
        .replace(nextPlusPattern, "$1\n");
}

/** One code unit of `simplifyText`. Separators keep their shape. */
function simplifyCharacter(text: string, index: number): string {
    const character = text.charAt(index);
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

/** Where the number starts and ends inside a candidate, without loose marks. */
function trimCandidate(
    candidate: string,
): { start: number; end: number } | undefined {
    let start = candidate.search(/[\d+(]/);
    let end = candidate.length;
    while (end > 0 && !/\d/.test(candidate.charAt(end - 1))) end -= 1;
    if (start === -1 || start >= end) return undefined;

    // A bracket that opens around the number is not part of it.
    const open = candidate.slice(start, end).split("(").length;
    const closed = candidate.slice(start, end).split(")").length;
    for (let extra = open - closed; extra > 0; extra -= 1) {
        if (candidate.charAt(start) !== "(") break;
        start += 1;
        while (candidate.charAt(start) === " ") start += 1;
    }

    return { start, end };
}

/** The candidate as a number: with `+` as it is, else in the first country that accepts it. */
function readCandidate(
    candidate: string,
    countries: readonly string[],
): ReadPhoneNumberType | undefined {
    if (/^[ (]*\+/.test(candidate)) {
        return readPhoneNumber(candidate, undefined);
    }

    for (const country of countries) {
        const number = readPhoneNumber(candidate, country);
        if (number !== undefined) return number;
    }

    return undefined;
}
