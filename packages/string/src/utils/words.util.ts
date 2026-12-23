import { splitIntoUnits } from "./units.util.js";

/** Class of one grapheme while words are being split. */
type GraphemeClassType =
    "upper" | "lower" | "otherLetter" | "digit" | "separator" | "other";

const separatorExpression = /^[\p{P}\p{Z}\p{S}\p{Cc}\p{Cf}\s]+$/u;
const digitExpression = /^\p{Nd}+$/u;
const upperExpression = /\p{Lu}|\p{Lt}/u;
const lowerExpression = /\p{Ll}/u;
const letterExpression = /\p{L}/u;
const emojiExpression = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;

/** Options that change where `splitIntoWords` places a boundary. */
export type WordSplitOptionsType = {
    /**
     * When `true`, a letter and a neighboring digit stay together, and a
     * separator between those runs is dropped. A digit followed by an
     * uppercase letter still starts a word, so `version2Beta` stays
     * `version2` and `Beta`.
     */
    mergeAmbiguousCharacters?: boolean;
    /**
     * When `true`, an apostrophe between two letters stays in the word
     * (`it's`). When `false`, the word keeps its letters and drops the
     * apostrophe (`its`).
     */
    keepApostrophes?: boolean;
    /**
     * When `true`, only separators end a word, so `iPhone` and `MP3` stay
     * whole.
     */
    keepCapitals?: boolean;
};

/**
 * Splits text into words for case conversion.
 *
 * Separators are Unicode punctuation, symbols, whitespace, and invisible
 * format characters. An apostrophe between two letters does not split a
 * word (`it's`, `O'Brien`). A lowercase letter followed by an uppercase
 * letter starts a word (`fooBar`). An uppercase run keeps together except
 * the last capital that starts a lowercase word (`XMLHttpRequest` is
 * `XML`, `Http`, `Request`). Emoji are their own words. A run of letters
 * with no case, including CJK, is one word. A soft hyphen is dropped. The
 * input is not changed.
 *
 * @example
 * splitIntoWords("fooBar") // ["foo", "Bar"]
 */
export function splitIntoWords(
    text: string,
    options: WordSplitOptionsType = {},
): string[] {
    // A soft hyphen only says where a word may break over two lines.
    const joined = text.replaceAll("\u00ad", "");
    if (joined.length === 0) return [];

    const graphemes = isAscii(joined)
        ? joined.split("")
        : splitIntoUnits(joined);
    const classes = graphemes.map((grapheme) => classifyGrapheme(grapheme));
    const mergeAmbiguousCharacters = options.mergeAmbiguousCharacters === true;
    const keepApostrophes = options.keepApostrophes === true;
    const words: string[] = [];
    let current = "";
    let currentClass: GraphemeClassType | undefined;
    let afterApostrophe = false;

    for (let index = 0; index < graphemes.length; index += 1) {
        const grapheme = graphemes[index] as string;
        const graphemeClass = classes[index] as GraphemeClassType;
        if (graphemeClass === "separator") {
            if (
                isLetterClass(currentClass) &&
                isLetterClass(classes[index + 1]) &&
                isApostrophe(grapheme)
            ) {
                if (keepApostrophes) current += grapheme;
                afterApostrophe = true;
                continue;
            }

            if (!mergeAmbiguousCharacters) {
                if (current.length > 0) {
                    words.push(current);
                    current = "";
                    currentClass = undefined;
                }
                continue;
            }

            let end = index + 1;
            while (classes[end] === "separator") end += 1;

            const nextClass = classes[end];
            const merges =
                currentClass !== undefined &&
                isAlphanumericClass(nextClass) &&
                mergesAmbiguous({ previous: currentClass, next: nextClass });
            if (!merges && current.length > 0) {
                words.push(current);
                current = "";
                currentClass = undefined;
            }

            index = end - 1;
            continue;
        }

        if (graphemeClass === "other") {
            if (current.length > 0) {
                words.push(current);
                current = "";
                currentClass = undefined;
            }
            words.push(grapheme);
            continue;
        }

        if (
            currentClass !== undefined &&
            !afterApostrophe &&
            options.keepCapitals !== true &&
            shouldStartWord({
                previous: currentClass,
                next: graphemeClass,
                classes,
                index,
                mergeAmbiguousCharacters,
            })
        ) {
            words.push(current);
            current = "";
        }

        current += grapheme;
        currentClass = graphemeClass;
        afterApostrophe = false;
    }

    if (current.length > 0) words.push(current);

    return words;
}

/** Whether every code unit is ASCII, so each code unit is one grapheme. */
function isAscii(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        if (text.charCodeAt(index) > 127) return false;
    }

    return true;
}

/** Whether the grapheme is `'` or `’`. */
function isApostrophe(grapheme: string): boolean {
    return grapheme === "'" || grapheme === "\u2019";
}

/** Classifies one grapheme for the word splitter. */
function classifyGrapheme(grapheme: string): GraphemeClassType {
    if (grapheme.length === 1) {
        const code = grapheme.charCodeAt(0);
        if (code <= 127) return classifyAscii(code);
    }

    if (emojiExpression.test(grapheme)) return "other";
    if (separatorExpression.test(grapheme)) return "separator";
    if (digitExpression.test(grapheme)) return "digit";
    if (!letterExpression.test(grapheme)) return "other";

    if (upperExpression.test(grapheme)) return "upper";
    if (lowerExpression.test(grapheme)) return "lower";

    return "otherLetter";
}

/** Classifies one ASCII code unit. Every non-alphanumeric ASCII unit separates. */
function classifyAscii(code: number): GraphemeClassType {
    if (code >= 65 && code <= 90) return "upper";
    if (code >= 97 && code <= 122) return "lower";
    if (code >= 48 && code <= 57) return "digit";

    return "separator";
}

/** Whether `graphemeClass` is a letter of any case. */
function isLetterClass(graphemeClass: GraphemeClassType | undefined): boolean {
    return (
        graphemeClass === "upper" ||
        graphemeClass === "lower" ||
        graphemeClass === "otherLetter"
    );
}

/** Whether `graphemeClass` is a letter or a digit. */
function isAlphanumericClass(
    graphemeClass: GraphemeClassType | undefined,
): graphemeClass is "upper" | "lower" | "otherLetter" | "digit" {
    return (
        graphemeClass === "upper" ||
        graphemeClass === "lower" ||
        graphemeClass === "otherLetter" ||
        graphemeClass === "digit"
    );
}

/**
 * Whether a word starts before the grapheme at `index`.
 */
function shouldStartWord({
    previous,
    next,
    classes,
    index,
    mergeAmbiguousCharacters,
}: {
    previous: GraphemeClassType;
    next: GraphemeClassType;
    classes: readonly GraphemeClassType[];
    index: number;
    mergeAmbiguousCharacters: boolean;
}): boolean {
    if (previous === "lower" && next === "upper") return true;
    if (previous === "upper" && next === "upper") {
        return classes[index + 1] === "lower";
    }

    if (previous === "otherLetter" && next !== "otherLetter") return true;
    if (next === "otherLetter" && previous !== "otherLetter") return true;

    const crossesDigit =
        (previous === "digit" && next !== "digit") ||
        (next === "digit" && previous !== "digit");
    if (!crossesDigit) return false;
    if (!mergeAmbiguousCharacters) return true;

    return !mergesAmbiguous({ previous, next });
}

/**
 * Whether two alphanumeric classes merge when `mergeAmbiguousCharacters`
 * is set.
 *
 * At least one side must be a digit, so two plain words around a separator
 * stay two words. A digit followed by an uppercase letter stays a boundary
 * so a camel-case word such as `Beta` is not swallowed by the digits
 * before it.
 */
function mergesAmbiguous({
    previous,
    next,
}: {
    previous: GraphemeClassType;
    next: GraphemeClassType;
}): boolean {
    const previousIsDigit = previous === "digit";
    const nextIsDigit = next === "digit";
    if (!previousIsDigit && !nextIsDigit) return false;
    if (previousIsDigit && nextIsDigit) return true;
    if (previousIsDigit && next === "upper") return false;

    return true;
}
