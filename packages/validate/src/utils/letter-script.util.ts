import type { LocaleType } from "../types/locale.type.js";

let segmenter: Intl.Segmenter | undefined;

const latinLanguages = new Set([
    "af",
    "ca",
    "cs",
    "da",
    "de",
    "en",
    "es",
    "et",
    "fi",
    "fr",
    "hr",
    "hu",
    "id",
    "it",
    "nb",
    "nl",
    "nn",
    "no",
    "pl",
    "pt",
    "ro",
    "sk",
    "sl",
    "sv",
    "tr",
    "vi",
]);

const scriptByLanguage: ReadonlyMap<string, RegExp> = new Map([
    ["ar", /^\p{Script_Extensions=Arabic}$/u],
    ["bg", /^\p{Script_Extensions=Cyrillic}$/u],
    ["el", /^\p{Script_Extensions=Greek}$/u],
    ["fa", /^\p{Script_Extensions=Arabic}$/u],
    ["he", /^\p{Script_Extensions=Hebrew}$/u],
    ["hi", /^\p{Script_Extensions=Devanagari}$/u],
    [
        "ja",
        /^(?:\p{Script_Extensions=Han}|\p{Script_Extensions=Hiragana}|\p{Script_Extensions=Katakana})$/u,
    ],
    ["ko", /^\p{Script_Extensions=Hangul}$/u],
    ["mr", /^\p{Script_Extensions=Devanagari}$/u],
    ["ru", /^\p{Script_Extensions=Cyrillic}$/u],
    ["th", /^\p{Script_Extensions=Thai}$/u],
    ["uk", /^\p{Script_Extensions=Cyrillic}$/u],
    ["zh", /^\p{Script_Extensions=Han}$/u],
]);

const letterPattern = /^\p{L}$/u;
const markPattern = /^\p{M}$/u;
const digitPattern = /^\p{Nd}$/u;
const latinPattern = /^\p{Script_Extensions=Latin}$/u;

/** How letters are limited for one call. */
export type LetterLocaleType =
    { kind: "any" } | { kind: "ascii" } | { kind: "script"; language: string };

/**
 * Reads the `locale` of `isAlpha` and `isAlphanumeric`.
 *
 * `"ascii"` (any letter case) allows only `A-Z` and `a-z`. A well-formed
 * tag uses that language's usual script. A malformed tag, an empty list
 * and an omitted locale all mean a letter of any script.
 *
 * @example
 * readLetterLocale("ascii") // { kind: "ascii" }
 * readLetterLocale("en_US") // { kind: "any" }
 */
export function readLetterLocale(
    locale: LocaleType | undefined,
): LetterLocaleType {
    const tags = readLocale(locale);
    if (tags === undefined) return { kind: "any" };

    const tag = tags[0] as string;
    if (tag.toLowerCase() === "ascii") return { kind: "ascii" };

    return {
        kind: "script",
        language: tag.toLowerCase().split("-")[0] as string,
    };
}

/**
 * Reports whether every grapheme of `text` is a letter, optionally with
 * decimal digits.
 *
 * Empty text is `false`. `"ascii"` allows only the Latin `A-Z` range, plus
 * `0-9` when digits are allowed. A known language uses that language's
 * usual script. An unknown language allows any letter.
 *
 * @example
 * isLetterText("Héllo", { kind: "any" }, false) // true
 */
export function isLetterText(
    text: string,
    locale: LetterLocaleType,
    allowDigits: boolean,
): boolean {
    if (text.length === 0) return false;
    if (locale.kind === "ascii") return isAsciiLetterText(text, allowDigits);

    return splitIntoGraphemes(text).every((grapheme) =>
        isLetterGrapheme(grapheme, locale, allowDigits),
    );
}

/** Whether every code unit is an ASCII letter, or a digit when allowed. */
function isAsciiLetterText(text: string, allowDigits: boolean): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        const letter =
            (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
        const digit = allowDigits && code >= 48 && code <= 57;
        if (!letter && !digit) return false;
    }

    return true;
}

/**
 * Whether one grapheme is made of allowed letters, marks, and optional
 * digits, and holds at least one letter or digit.
 */
function isLetterGrapheme(
    grapheme: string,
    locale: LetterLocaleType,
    allowDigits: boolean,
): boolean {
    let sawLetterOrDigit = false;

    for (const character of grapheme) {
        if (markPattern.test(character)) continue;
        if (allowDigits && digitPattern.test(character)) {
            sawLetterOrDigit = true;
            continue;
        }
        if (isAllowedLetter(character, locale)) {
            sawLetterOrDigit = true;
            continue;
        }

        return false;
    }

    return sawLetterOrDigit;
}

/** Whether `character` is a letter of the locale's script. */
function isAllowedLetter(character: string, locale: LetterLocaleType): boolean {
    if (!letterPattern.test(character)) return false;
    if (locale.kind !== "script") return true;

    const script = scriptByLanguage.get(locale.language);
    if (script !== undefined) return script.test(character);
    if (latinLanguages.has(locale.language)) {
        return latinPattern.test(character);
    }

    return true;
}

/**
 * Reads a `locale` argument. A tag `Intl` refuses, such as `"en_US"`, an
 * empty list and an omitted locale all give `undefined`, which means the
 * locale-independent rules.
 *
 * @example
 * readLocale("tr") // ["tr"]
 * readLocale("en_US") // undefined
 */
function readLocale(locale: LocaleType | undefined): string[] | undefined {
    if (locale === undefined) return undefined;

    try {
        const tags = Intl.getCanonicalLocales(locale as string | string[]);

        return tags.length > 0 ? tags : undefined;
    } catch {
        return undefined;
    }
}

/**
 * Splits text into graphemes, as a new array.
 *
 * Graphemes come from `Intl.Segmenter` with the `"en"` locale, so the result
 * does not depend on the machine. A family emoji, a flag, a letter with
 * combining marks and `\r\n` are each one grapheme.
 *
 * @example
 * splitIntoGraphemes("e\u0301a") // ["e\u0301", "a"]
 */
function splitIntoGraphemes(text: string): string[] {
    segmenter ??= new Intl.Segmenter(["en"], { granularity: "grapheme" });

    const graphemes: string[] = [];
    for (const { segment } of segmenter.segment(text)) {
        graphemes.push(segment);
    }

    return graphemes;
}
