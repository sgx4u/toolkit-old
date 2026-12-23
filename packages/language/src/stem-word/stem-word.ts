import { foldText } from "../utils/folding.util.js";

const vowels = new Set(["a", "e", "i", "o", "u", "y"]);
const doubles = new Set(["bb", "dd", "ff", "gg", "mm", "nn", "pp", "rr", "tt"]);
const validLi = new Set(["c", "d", "e", "g", "h", "k", "m", "n", "r", "t"]);
const regionPrefixes = [
    "gener",
    "commun",
    "arsen",
    "past",
    "univers",
    "later",
    "emerg",
    "organ",
    "inter",
];
const invariant = new Set([
    "sky",
    "news",
    "howe",
    "atlas",
    "cosmos",
    "bias",
    "andes",
]);
const exceptionMap = new Map([
    ["skis", "ski"],
    ["skies", "sky"],
    ["idly", "idl"],
    ["gently", "gentl"],
    ["ugly", "ugli"],
    ["early", "earli"],
    ["only", "onli"],
    ["singly", "singl"],
]);

/**
 * Returns the English Porter2 (Snowball English) stem of a word.
 *
 * The call takes the bare word. The word is lower-cased with the
 * locale-independent rules. An apostrophe is a letter, and `’` is read and
 * returned as `'`. An accent typed as a separate mark is composed. A word of two
 * letters or fewer is returned unchanged after that lower-casing, except
 * for the listed exceptional forms. Nothing throws and no input is mutated.
 *
 * @example
 * stemWord("consigned") // "consign"
 * stemWord("running") // "run"
 * stemWord("sky") // "sky"
 * @see {@link getSoundex} Encodes an English name as a four-character code.
 * @see {@link removeStopWords} Drops common words before a stem or a count.
 */
export function stemWord(text: string): string {
    const word = foldText(text).toLowerCase();
    const exceptional = exceptionMap.get(word);
    if (exceptional !== undefined) return exceptional;
    if (invariant.has(word)) return word;
    if (word.length <= 2) return word;

    const marked = markVowels(stripLeadingApostrophe(word));
    const regions = markRegions(marked.word);
    let stemmed = step1a(marked.word);
    stemmed = step1b(stemmed, regions);
    stemmed = step1c(stemmed);
    stemmed = step2(stemmed, regions);
    stemmed = step3(stemmed, regions);
    stemmed = step4(stemmed, regions);
    stemmed = step5(stemmed, regions);

    return marked.foundY ? stemmed.replaceAll("Y", "y") : stemmed;
}

/** Drops one leading apostrophe. */
function stripLeadingApostrophe(word: string): string {
    return word.startsWith("'") ? word.slice(1) : word;
}

/**
 * Marks a consonantal `y` as `Y` so later steps can treat it as a
 * consonant.
 */
function markVowels(word: string): { word: string; foundY: boolean } {
    if (word.length === 0) return { word, foundY: false };

    let result = word;
    let foundY = false;
    if (result.startsWith("y")) {
        result = `Y${result.slice(1)}`;
        foundY = true;
    }

    let next = "";
    for (let index = 0; index < result.length; index += 1) {
        const character = result.charAt(index);
        if (
            character === "y" &&
            index > 0 &&
            vowels.has(result.charAt(index - 1))
        ) {
            next += "Y";
            foundY = true;
            continue;
        }

        next += character;
    }

    return { word: next, foundY };
}

/** R1 and R2 start indexes of `word`. */
function markRegions(word: string): { r1: number; r2: number } {
    let r1 = word.length;
    for (const prefix of regionPrefixes) {
        if (word.startsWith(prefix)) {
            r1 = prefix.length;
            break;
        }
    }
    if (r1 === word.length) r1 = regionAfter(word, 0);

    return { r1, r2: regionAfter(word, r1) };
}

/** Index after the first non-vowel that follows a vowel, starting at `from`. */
function regionAfter(word: string, from: number): number {
    let index = from;
    while (index < word.length && !isVowel(word.charAt(index))) index += 1;
    while (index < word.length && isVowel(word.charAt(index))) index += 1;
    if (index < word.length) index += 1;

    return index;
}

/** Whether `character` is a vowel, treating `Y` as a consonant. */
function isVowel(character: string): boolean {
    return vowels.has(character);
}

/** Step 1a: plurals and possessives. */
function step1a(word: string): string {
    let result = word;
    if (result.endsWith("'s'")) result = result.slice(0, -3);
    else if (result.endsWith("'s")) result = result.slice(0, -2);
    else if (result.endsWith("'")) result = result.slice(0, -1);

    if (result.endsWith("sses")) return `${result.slice(0, -4)}ss`;
    if (result.endsWith("ied") || result.endsWith("ies")) {
        return result.length > 4
            ? `${result.slice(0, -3)}i`
            : `${result.slice(0, -3)}ie`;
    }
    if (result.endsWith("us") || result.endsWith("ss")) return result;
    if (result.endsWith("s")) {
        const stem = result.slice(0, -1);
        for (let index = 0; index < stem.length - 1; index += 1) {
            if (isVowel(stem.charAt(index))) return stem;
        }
    }

    return result;
}

/** Step 1b: past and progressive endings. */
function step1b(word: string, regions: { r1: number; r2: number }): string {
    if (word.endsWith("eedly") || word.endsWith("eed")) {
        const suffix = word.endsWith("eedly") ? "eedly" : "eed";
        if (word.length - suffix.length >= regions.r1) {
            const stem = word.slice(0, -suffix.length);
            if (stem === "proc" || stem === "exc" || stem === "succ") {
                return word;
            }

            return `${stem}ee`;
        }

        return word;
    }

    if (word.endsWith("ingly")) return step1bEdIng(word, "ingly", regions);
    if (word.endsWith("edly")) return step1bEdIng(word, "edly", regions);
    if (word.endsWith("ing")) {
        const stem = word.slice(0, -3);
        if (
            stem.length >= 2 &&
            stem.endsWith("y") &&
            !isVowel(stem.charAt(stem.length - 2)) &&
            stem.length === 2
        ) {
            return `${stem.slice(0, -1)}ie`;
        }
        if (
            stem === "inn" ||
            stem === "out" ||
            stem === "cann" ||
            stem === "herr" ||
            stem === "earr" ||
            stem === "even"
        ) {
            return word;
        }

        return step1bEdIng(word, "ing", regions);
    }
    if (word.endsWith("ed")) return step1bEdIng(word, "ed", regions);

    return word;
}

/** Shared `ed` / `ing` deletion and the repairs that follow it. */
function step1bEdIng(
    word: string,
    suffix: string,
    regions: { r1: number; r2: number },
): string {
    const stem = word.slice(0, -suffix.length);
    if (![...stem].some((character) => isVowel(character))) return word;

    if (stem.endsWith("at") || stem.endsWith("bl") || stem.endsWith("iz")) {
        return `${stem}e`;
    }
    if (stem.length >= 2 && doubles.has(stem.slice(-2))) {
        const before = stem.charAt(stem.length - 3);
        if (
            stem.length === 3 &&
            (before === "a" || before === "e" || before === "o")
        ) {
            return stem;
        }

        return stem.slice(0, -1);
    }
    if (stem.length === regions.r1 && isShortWord(stem)) return `${stem}e`;

    return stem;
}

/** Whether `word` ends with a short syllable and R1 is empty for that word. */
function isShortWord(word: string): boolean {
    if (word === "past") return true;
    if (word.length === 2) {
        return isVowel(word.charAt(0)) && !isVowel(word.charAt(1));
    }
    if (word.length < 3) return false;

    const last = word.charAt(word.length - 1);
    const middle = word.charAt(word.length - 2);
    const before = word.charAt(word.length - 3);

    return (
        !isVowel(before) &&
        isVowel(middle) &&
        !isVowel(last) &&
        last !== "w" &&
        last !== "x" &&
        last !== "Y"
    );
}

/** Step 1c: terminal `y` after a consonant. */
function step1c(word: string): string {
    if (word.length < 3) return word;
    const last = word.charAt(word.length - 1);
    if (last !== "y" && last !== "Y") return word;
    if (isVowel(word.charAt(word.length - 2))) return word;

    return `${word.slice(0, -1)}i`;
}

/** Step 2: derivational suffixes in R1. */
function step2(word: string, regions: { r1: number; r2: number }): string {
    const replacements: [string, string][] = [
        ["ization", "ize"],
        ["ational", "ate"],
        ["fulness", "ful"],
        ["ousness", "ous"],
        ["iveness", "ive"],
        ["tional", "tion"],
        ["biliti", "ble"],
        ["ogist", "og"],
        ["lessli", "less"],
        ["entli", "ent"],
        ["ation", "ate"],
        ["alism", "al"],
        ["aliti", "al"],
        ["ousli", "ous"],
        ["iviti", "ive"],
        ["fulli", "ful"],
        ["enci", "ence"],
        ["anci", "ance"],
        ["abli", "able"],
        ["izer", "ize"],
        ["ator", "ate"],
        ["alli", "al"],
        ["bli", "ble"],
        ["ogi", "og"],
        ["li", ""],
    ];
    const match = longestSuffix(
        word,
        replacements.map(([suffix]) => suffix),
    );
    if (match === undefined || word.length - match.length < regions.r1) {
        return word;
    }
    if (match === "ogi") {
        return word.endsWith("logi") ? `${word.slice(0, -3)}og` : word;
    }
    if (match === "li") {
        return validLi.has(word.charAt(word.length - 3))
            ? word.slice(0, -2)
            : word;
    }
    const replacement =
        replacements.find(([suffix]) => suffix === match)?.[1] ?? "";

    return `${word.slice(0, -match.length)}${replacement}`;
}

/** Step 3: further derivational suffixes in R1. */
function step3(word: string, regions: { r1: number; r2: number }): string {
    const match = longestSuffix(word, [
        "ational",
        "tional",
        "alize",
        "icate",
        "iciti",
        "ative",
        "ical",
        "ness",
        "ful",
    ]);
    if (match === undefined) return word;
    if (match === "ative") {
        return word.length - match.length >= regions.r2
            ? word.slice(0, -5)
            : word;
    }
    if (word.length - match.length < regions.r1) return word;
    if (match === "tional") return `${word.slice(0, -6)}tion`;
    if (match === "ational") return `${word.slice(0, -7)}ate`;
    if (match === "alize") return `${word.slice(0, -5)}al`;
    if (match === "icate" || match === "iciti" || match === "ical") {
        return `${word.slice(0, -match.length)}ic`;
    }
    if (match === "ful") return word.slice(0, -3);
    if (match === "ness") return word.slice(0, -4);

    return word;
}

/** Step 4: residual suffixes in R2. */
function step4(word: string, regions: { r1: number; r2: number }): string {
    const match = longestSuffix(word, [
        "ement",
        "able",
        "ible",
        "ance",
        "ence",
        "ment",
        "ant",
        "ent",
        "ism",
        "ate",
        "iti",
        "ous",
        "ive",
        "ize",
        "ion",
        "al",
        "er",
        "ic",
    ]);
    if (match === undefined || word.length - match.length < regions.r2) {
        return word;
    }
    if (match === "ion") {
        return word.endsWith("sion") || word.endsWith("tion")
            ? word.slice(0, -3)
            : word;
    }

    return word.slice(0, -match.length);
}

/** Longest suffix of `word` that is in `suffixes`. */
function longestSuffix(
    word: string,
    suffixes: readonly string[],
): string | undefined {
    let match: string | undefined;
    for (const suffix of suffixes) {
        if (
            word.endsWith(suffix) &&
            (match === undefined || suffix.length > match.length)
        ) {
            match = suffix;
        }
    }

    return match;
}

/** Step 5: terminal `e` and double `l`. */
function step5(word: string, regions: { r1: number; r2: number }): string {
    if (word.endsWith("e")) {
        const stem = word.slice(0, -1);
        if (word.length - 1 >= regions.r2) return stem;
        if (word.length - 1 >= regions.r1 && !isShortWord(stem)) return stem;
    }
    if (word.endsWith("ll") && word.length - 1 >= regions.r2) {
        return word.slice(0, -1);
    }

    return word;
}
