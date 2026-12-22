import {
    html4EntityNames,
    html5NamedCharacters,
    html5OptionalSemicolon,
} from "../data/html-named-characters.data.js";
import type { HtmlEntityLevelType } from "../types/html-entity-level.type.js";

const alwaysEscaped = new Set<string>(["&", "<", ">", '"', "'"]);

const xmlNamesMap: ReadonlyMap<string, string> = new Map([
    ["&", "amp"],
    ["<", "lt"],
    [">", "gt"],
    ['"', "quot"],
    ["'", "apos"],
]);

let html5Names: Map<string, string> | undefined;
let html4Names: Map<string, string> | undefined;
let html4NameSet: Set<string> | undefined;
let optionalSemicolon: Set<string> | undefined;
let longestOptionalNameLength: number | undefined;

/**
 * Escapes `text` at `level`.
 *
 * @example
 * escapeHtmlEntityText({ text: "<", level: "html5" }) // "&lt;"
 */
export function escapeHtmlEntityText({
    text,
    level,
}: {
    text: string;
    level: HtmlEntityLevelType;
}): string {
    const names = namesForLevel(level);
    let escaped = "";
    for (const character of text) {
        const name = names.get(character);
        if (name !== undefined) {
            escaped += `&${name};`;
            continue;
        }

        if (alwaysEscaped.has(character)) {
            const codePoint = character.codePointAt(0) as number;
            escaped += `&#${codePoint};`;
            continue;
        }

        escaped += character;
    }

    return escaped;
}

/**
 * Decodes character references in `text` at `level`. In an attribute value, a
 * name without a semicolon stays as written before a letter, a digit or `=`,
 * as in a browser.
 *
 * @example
 * unescapeHtmlEntityText({ text: "&amp;", level: "html5" }) // "&"
 * unescapeHtmlEntityText({ text: "&region", level: "html5", isAttribute: true }) // "&region"
 */
export function unescapeHtmlEntityText({
    text,
    level,
    isAttribute = false,
}: {
    text: string;
    level: HtmlEntityLevelType;
    isAttribute?: boolean;
}): string {
    let decoded = "";
    for (let index = 0; index < text.length;) {
        if (text.charAt(index) !== "&") {
            decoded += text.charAt(index);
            index += 1;
            continue;
        }

        const reference = readReference({
            text,
            start: index,
            level,
            isAttribute,
        });
        if (reference === undefined) {
            decoded += "&";
            index += 1;
            continue;
        }

        decoded += reference.replacement;
        index = reference.nextIndex;
    }

    return decoded;
}

/** One decoded reference and the index just after it. */
type DecodedReferenceType = {
    replacement: string;
    nextIndex: number;
};

/** A numeric reference and how many characters of the body it consumed. */
type NumericReferenceType = {
    replacement: string;
    consumed: number;
};

/** The character-to-name map for `level`. */
function namesForLevel(
    level: HtmlEntityLevelType,
): ReadonlyMap<string, string> {
    if (level === "xml") return xmlNamesMap;
    if (level === "html4") {
        html4Names ??= buildReverseMap(html4EntityNames);
        return html4Names;
    }

    html5Names ??= buildReverseMap(Object.keys(html5NamedCharacters));

    return html5Names;
}

/** Reads one character reference that starts at `start`. */
function readReference({
    text,
    start,
    level,
    isAttribute,
}: {
    text: string;
    start: number;
    level: HtmlEntityLevelType;
    isAttribute: boolean;
}): DecodedReferenceType | undefined {
    const numeric = readNumericReference(text, start + 1);
    if (numeric !== undefined) {
        return {
            replacement: numeric.replacement,
            nextIndex: start + 1 + numeric.consumed,
        };
    }

    return readNamedReference({ text, start, level, isAttribute });
}

/** Builds a character-to-name map from `names`. */
function buildReverseMap(names: readonly string[]): Map<string, string> {
    const map = new Map<string, string>();
    for (const name of names) {
        const characters = html5NamedCharacters[name];
        if (characters === undefined || Array.from(characters).length !== 1) {
            continue;
        }
        if (characters <= "\u007f" && !alwaysEscaped.has(characters)) continue;

        const current = map.get(characters);
        if (current === undefined || preferName({ candidate: name, current })) {
            map.set(characters, name);
        }
    }

    return map;
}

/** Reads a decimal or hexadecimal numeric reference at `from`. */
function readNumericReference(
    text: string,
    from: number,
): NumericReferenceType | undefined {
    if (text.charAt(from) !== "#") return undefined;

    let index = from + 1;
    const hexadecimal =
        text.charAt(index) === "x" || text.charAt(index) === "X";
    if (hexadecimal) index += 1;

    const digitsStart = index;
    while (
        index < text.length &&
        isNumericDigit(text.charAt(index), hexadecimal)
    ) {
        index += 1;
    }
    if (index === digitsStart) return undefined;

    const digits = text.slice(digitsStart, index);
    const consumed = (text.charAt(index) === ";" ? index + 1 : index) - from;
    const codePoint = hexadecimal
        ? Number.parseInt(digits, 16)
        : Number(digits);

    return {
        replacement: numericCharacter(codePoint),
        consumed,
    };
}

/** Whether `character` is a digit of the chosen numeric base. */
function isNumericDigit(character: string, hexadecimal: boolean): boolean {
    if (character >= "0" && character <= "9") return true;
    if (!hexadecimal) return false;

    return (
        (character >= "a" && character <= "f") ||
        (character >= "A" && character <= "F")
    );
}

/** Reads a named character reference. */
function readNamedReference({
    text,
    start,
    level,
    isAttribute,
}: {
    text: string;
    start: number;
    level: HtmlEntityLevelType;
    isAttribute: boolean;
}): DecodedReferenceType | undefined {
    const raw = readName(text, start + 1);
    if (raw === undefined) return undefined;

    if (text.charAt(start + 1 + raw.length) === ";") {
        const replacement = replacementFor({ name: raw, level });
        if (replacement !== undefined) {
            return {
                replacement,
                nextIndex: start + 1 + raw.length + 1,
            };
        }
    }

    const optional = longestOptionalReference({ raw, level });
    if (optional === undefined) return undefined;

    const nextIndex = start + 1 + optional.name.length;
    if (isAttribute && /[a-z0-9=]/i.test(text.charAt(nextIndex))) {
        return undefined;
    }

    return { replacement: optional.replacement, nextIndex };
}

/** Reads a leading entity name, or `undefined` when none starts here. */
function readName(text: string, from: number): string | undefined {
    if (from >= text.length || !isAsciiLetter(text.charAt(from))) {
        return undefined;
    }

    let index = from + 1;
    while (index < text.length && isNameCharacter(text.charAt(index))) {
        index += 1;
    }

    return text.slice(from, index);
}

/** Whether `character` is an ASCII letter. */
function isAsciiLetter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z")
    );
}

/** Whether `character` may continue an entity name. */
function isNameCharacter(character: string): boolean {
    return isAsciiLetter(character) || (character >= "0" && character <= "9");
}

/**
 * Windows-1252 characters for the C1 code points `0x80` to `0x9F`.
 */
const windows1252Characters =
    "\u20ac\u0081\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u008d\u017d\u008f" +
    "\u0090\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u009d\u017e\u0178";

/** Whether `candidate` should replace `current` as the name for a character. */
function preferName({
    candidate,
    current,
}: {
    candidate: string;
    current: string;
}): boolean {
    if (candidate.length !== current.length) {
        return candidate.length < current.length;
    }

    const candidateLower = candidate === candidate.toLowerCase();
    const currentLower = current === current.toLowerCase();
    if (candidateLower !== currentLower) return candidateLower;

    return candidate < current;
}

/** The character a numeric reference to `codePoint` stands for. */
function numericCharacter(codePoint: number): string {
    if (
        codePoint === 0 ||
        codePoint > 0x10ffff ||
        (codePoint >= 0xd800 && codePoint <= 0xdfff)
    ) {
        return "\ufffd";
    }
    if (codePoint >= 0x80 && codePoint <= 0x9f) {
        return windows1252Characters.charAt(codePoint - 0x80);
    }

    return String.fromCodePoint(codePoint);
}

/** The longest prefix of `raw` that may omit its semicolon. */
function longestOptionalReference({
    raw,
    level,
}: {
    raw: string;
    level: HtmlEntityLevelType;
}): { name: string; replacement: string } | undefined {
    const optional = optionalSemicolonNames();
    longestOptionalNameLength ??= Math.max(
        ...html5OptionalSemicolon.map((name) => name.length),
    );
    const longestLength = Math.min(raw.length, longestOptionalNameLength);
    for (let length = longestLength; length > 0; length -= 1) {
        const prefix = raw.slice(0, length);
        if (!optional.has(prefix)) continue;

        const replacement = replacementFor({ name: prefix, level });
        if (replacement !== undefined) return { name: prefix, replacement };
    }

    return undefined;
}

/** The replacement for `name` when `level` allows it. */
function replacementFor({
    name,
    level,
}: {
    name: string;
    level: HtmlEntityLevelType;
}): string | undefined {
    if (!nameAllowed({ name, level })) return undefined;

    return html5NamedCharacters[name];
}

/** Whether `level` recognizes `name`. */
function nameAllowed({
    name,
    level,
}: {
    name: string;
    level: HtmlEntityLevelType;
}): boolean {
    if (level === "xml") {
        return (
            name === "amp" ||
            name === "lt" ||
            name === "gt" ||
            name === "quot" ||
            name === "apos"
        );
    }

    if (level === "html4") {
        html4NameSet ??= new Set(html4EntityNames);
        return html4NameSet.has(name);
    }

    return Object.hasOwn(html5NamedCharacters, name);
}

/** The HTML names that may omit a trailing semicolon. */
function optionalSemicolonNames(): Set<string> {
    optionalSemicolon ??= new Set(html5OptionalSemicolon);
    return optionalSemicolon;
}
