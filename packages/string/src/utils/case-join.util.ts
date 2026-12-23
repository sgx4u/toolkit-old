import {
    apaSmallWords,
    chicagoSmallWords,
} from "../data/title-case-small-words.data.js";
import type { CaseNameType } from "../types/case-name.type.js";
import type { TitleCaseStyleType } from "../types/title-case-style.type.js";
import { toLowerCaseIn, toUpperCaseIn } from "./locale.util.js";
import { splitIntoUnits } from "./units.util.js";

const upperLetterExpression = /\p{Lu}|\p{Lt}/u;
const lowerLetterExpression = /\p{Ll}/u;

/** How a case pattern writes each word and what it puts between words. */
type CasePatternType = {
    /** Separator between words. An empty string concatenates them. */
    separator: string;
    /** Casing applied to every word before the first-word exception. */
    wordCase: "lower" | "capital" | "upper";
    /** Casing of the first word when it differs from the rest. */
    firstWordCase?: "lower" | "capital";
    /**
     * When `true`, an all-uppercase word of at least two letters
     * stays uppercase.
     */
    preserveAcronym?: boolean;
};

const casePatterns: Record<
    Exclude<CaseNameType, "title" | "sentence" | "lower" | "upper">,
    CasePatternType
> = {
    camel: {
        separator: "",
        wordCase: "capital",
        firstWordCase: "lower",
        preserveAcronym: true,
    },
    pascal: { separator: "", wordCase: "capital", preserveAcronym: true },
    snake: { separator: "_", wordCase: "lower" },
    kebab: { separator: "-", wordCase: "lower" },
    constant: { separator: "_", wordCase: "upper" },
    dot: { separator: ".", wordCase: "lower" },
    path: { separator: "/", wordCase: "lower" },
    train: { separator: "-", wordCase: "capital", preserveAcronym: true },
    "pascal-snake": {
        separator: "_",
        wordCase: "capital",
        preserveAcronym: true,
    },
    capital: { separator: " ", wordCase: "capital" },
    "no-case": { separator: " ", wordCase: "lower" },
};

/**
 * Joins words in a programming or prose case that is not title or sentence.
 *
 * `keepConsecutiveUppercase` only changes camel, pascal, train, and
 * pascal-snake. The other patterns lowercase or uppercase every letter,
 * so an acronym cannot stay mixed. The input words are not changed.
 */
export function joinCaseWords({
    words,
    caseName,
    locale,
    keepConsecutiveUppercase,
    keepCapitals = false,
}: {
    words: readonly string[];
    caseName: Exclude<CaseNameType, "title" | "sentence" | "lower" | "upper">;
    locale: string[] | undefined;
    keepConsecutiveUppercase: boolean;
    keepCapitals?: boolean;
}): string {
    const pattern = casePatterns[caseName];
    const preserveAcronym =
        keepConsecutiveUppercase && pattern.preserveAcronym === true;

    return words
        .map((word, index) => {
            if (keepCapitals && hasInnerCapital(word)) return word;

            const wordCase =
                index === 0 && pattern.firstWordCase !== undefined
                    ? pattern.firstWordCase
                    : pattern.wordCase;
            if (index === 0 && wordCase === "lower") {
                return toLowerCaseIn(word, locale);
            }

            return writeWord({ word, wordCase, locale, preserveAcronym });
        })
        .join(pattern.separator);
}

/**
 * Joins words as a sentence: first grapheme upper, the rest lower, spaces
 * between words.
 */
export function joinSentenceCase({
    words,
    locale,
}: {
    words: readonly string[];
    locale: string[] | undefined;
}): string {
    const lower = words.map((word) => toLowerCaseIn(word, locale)).join(" ");
    const graphemes = splitIntoUnits(lower);
    const first = graphemes[0];
    if (first === undefined) return lower;

    return toUpperCaseIn(first, locale) + graphemes.slice(1).join("");
}

/**
 * Joins words in title case.
 *
 * Small words stay lowercase unless they are the first or last word.
 * Comparison uses the locale. The caller can replace the list.
 */
export function joinTitleCase({
    words,
    locale,
    style,
    smallWords,
    keepCapitals = false,
}: {
    words: readonly string[];
    locale: string[] | undefined;
    style: TitleCaseStyleType;
    smallWords: readonly string[] | undefined;
    keepCapitals?: boolean;
}): string {
    const list = smallWords ?? smallWordsForStyle(style);
    const smallWordSet = new Set(
        list.map((word) => toLowerCaseIn(word, locale)),
    );

    return words
        .map((word, index) => {
            if (keepCapitals && hasInnerCapital(word)) return word;

            const lower = toLowerCaseIn(word, locale);
            const isEdge = index === 0 || index === words.length - 1;
            if (!isEdge && smallWordSet.has(lower)) return lower;

            return writeWord({
                word,
                wordCase: "capital",
                locale,
                preserveAcronym: false,
            });
        })
        .join(" ");
}

/**
 * Writes one word in `wordCase`. When `preserveAcronym` is true and the
 * word is an acronym, keep it uppercase.
 */
function writeWord({
    word,
    wordCase,
    locale,
    preserveAcronym,
}: {
    word: string;
    wordCase: "lower" | "capital" | "upper";
    locale: string[] | undefined;
    preserveAcronym: boolean;
}): string {
    if (preserveAcronym && isAcronym(word)) {
        return toUpperCaseIn(word, locale);
    }

    const lower = toLowerCaseIn(word, locale);
    if (wordCase === "lower") return lower;
    if (wordCase === "upper") return toUpperCaseIn(lower, locale);

    const graphemes = splitIntoUnits(lower);
    const first = graphemes[0];
    if (first === undefined) return lower;

    return toUpperCaseIn(first, locale) + graphemes.slice(1).join("");
}

/** Whether `word` has a capital after its first character. */
function hasInnerCapital(word: string): boolean {
    return upperLetterExpression.test(
        word.slice(String.fromCodePoint(word.codePointAt(0) ?? 0).length),
    );
}

/** Small words for a title-case style. */
function smallWordsForStyle(style: TitleCaseStyleType): readonly string[] {
    if (style === "apa") return apaSmallWords;
    if (style === "chicago") return chicagoSmallWords;

    return [];
}

/**
 * Whether `word` is an acronym that can stay in uppercase.
 *
 * An acronym has at least two uppercase letters and no lowercase letter.
 * `ID` and `XML` qualify. `Http` does not.
 */
function isAcronym(word: string): boolean {
    let uppercaseCount = 0;
    for (const character of word) {
        if (lowerLetterExpression.test(character)) return false;
        if (upperLetterExpression.test(character)) {
            uppercaseCount += 1;
        }
    }

    return uppercaseCount >= 2;
}
