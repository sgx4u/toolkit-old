import { removeDiacritics } from "@sgx4u/string-toolkit";
import { englishProfanity } from "../data/profanity.data.js";
import { readTextArguments } from "../utils/arguments.util.js";
import { foldText } from "../utils/folding.util.js";
import { readLocale } from "../utils/locale.util.js";
import type {
    FindProfanityArgumentsType,
    ProfanityMatchType,
} from "./find-profanity.type.js";

/** The listed words, by the word with each run of a letter cut to one. */
type WordIndexType = Map<string, string[]>;

/** What one call looks for. */
type SearchType = {
    /** The caller's words, then the built-in list. */
    indexes: readonly WordIndexType[];
    /** The words to let through. */
    allowed: ReadonlySet<string>;
    /** The caller's words, letter by letter. */
    extra: LetterTreeType;
    /** Splits text written without spaces. */
    segmenter: Intl.Segmenter;
};

/** Words stored letter by letter, so that one pass over a text reads them. */
type LetterTreeType = {
    /** Whether a word ends here. */
    isWord: boolean;
    /** The next letters. */
    next: Map<string, LetterTreeType>;
};

/** The characters read in place of a letter. */
const disguises: Readonly<Record<string, string>> = {
    "0": "o",
    "1": "i",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t",
    "@": "a",
    $: "s",
    "!": "i",
    "|": "i",
    "+": "t",
};

/** Characters that are punctuation at the edge of a word. */
const edgeSymbols = "!*|+";

/** Letters of the scripts that are written without spaces between words. */
const unspacedScripts =
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/** A longer run of characters is not compared with wildcards. */
const maximumWildcardLength = 30;

let englishIndex: WordIndexType | undefined;

/**
 * Finds offensive words in the text.
 *
 * The call takes the text itself or one arguments object. Only whole words
 * are found, so `"class"` and `"Scunthorpe"` pass. Case and Latin accents
 * are ignored, and a decomposed accent is the composed letter. Simple disguises are read: digits and symbols for letters
 * (`sh1t`, `a$$`), `*` inside a word (`f*ck`) and a letter repeated three
 * times or more (`fuuuck`). Letters spaced apart (`f u c k`) and words
 * joined together (`MyAssHat`) are not found. Text written without spaces,
 * such as Japanese, Chinese or Thai, is split into words with
 * `Intl.Segmenter`. A number, also with a plural `s` as in `717s`, is never
 * a match. Each find is listed in the order of the text.
 *
 * The built-in list holds about 140 English words that are offensive in
 * nearly every use, swear words and slurs among them. It is chosen from the
 * word list of `cuss` (MIT license, Titus Wormer). It leaves out mild words
 * such as `damn`, `hell` and `crap`, and words with a common innocent
 * meaning such as `cock`, `dick` and `tits`; add those with `extraWords`.
 * No list catches everything, and a listed word can be innocent in context,
 * such as `ass` for a donkey or `Kike` as a person's name; let those through
 * with `allowedWords`. Text with no find returns `[]`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * findProfanity("What the f*ck") // [{ word: "fuck", start: 9, end: 13 }]
 * findProfanity("A class in Scunthorpe") // []
 * findProfanity({ text: "Damn it", extraWords: ["damn"] })
 * // [{ word: "damn", start: 0, end: 4 }]
 * @see {@link removeStopWords} Drops common words from a text.
 */
export function findProfanity(
    input: string | FindProfanityArgumentsType,
): ProfanityMatchType[] {
    const {
        text,
        locale,
        extraWords = [],
        allowedWords = [],
    } = readTextArguments<FindProfanityArgumentsType>(input);
    const extra = extraWords.map(toPlainForm);
    // Words are compared in plain form and reported as the caller wrote them.
    const written = new Map(
        extraWords.map((word) => [toPlainForm(word), word.toLowerCase()]),
    );
    const indexes = [buildIndex(extra)];
    const tags = readLocale(locale);
    const language = (tags?.[0] ?? "en").split("-")[0];
    if (language === "en") indexes.push(readEnglishIndex());
    const allowed = new Set(allowedWords.map(toPlainForm));
    const search: SearchType = {
        indexes,
        allowed,
        extra: buildLetterTree(extra),
        segmenter: new Intl.Segmenter(tags ?? "en", { granularity: "word" }),
    };

    const matches: ProfanityMatchType[] = [];
    for (const token of text.matchAll(/[\p{L}\p{M}\p{N}@$*!|+]+/gu)) {
        for (const { word, start, end } of matchParts(token[0], search)) {
            matches.push({
                word: written.get(word) ?? word,
                start: token.index + start,
                end: token.index + end,
            });
        }
    }

    return matches;
}

/** The form words are compared in: folded, lower case, no Latin accents. */
function toPlainForm(word: string): string {
    return removeDiacritics(foldText(word).toLowerCase());
}

/** Groups `words` by their squeezed form. */
function buildIndex(words: readonly string[]): WordIndexType {
    const index: WordIndexType = new Map();
    for (const word of words) {
        if (word === "") continue;
        const key = squeeze(word);
        const group = index.get(key);
        if (group === undefined) index.set(key, [word]);
        else group.push(word);
    }

    return index;
}

/** The words as one tree of letters. */
function buildLetterTree(words: readonly string[]): LetterTreeType {
    const root: LetterTreeType = { isWord: false, next: new Map() };
    for (const word of words) {
        let node = root;
        for (const letter of word) {
            let child = node.next.get(letter);
            if (child === undefined) {
                child = { isWord: false, next: new Map() };
                node.next.set(letter, child);
            }
            node = child;
        }
        if (node !== root) node.isWord = true;
    }

    return root;
}

/** The index of the built-in list, built on the first call. */
function readEnglishIndex(): WordIndexType {
    englishIndex ??= buildIndex(englishProfanity.trim().split(/\s+/u));

    return englishIndex;
}

/**
 * The finds of a token: the whole token, or else its parts between `!`, `|`
 * and `+`, so that `shit!now` is found.
 */
function matchParts(token: string, search: SearchType): ProfanityMatchType[] {
    const whole = matchToken(token, search);
    if (whole !== undefined) return [whole];
    if (search.allowed.has(toPlainForm(token))) return [];

    const found: ProfanityMatchType[] = [];
    for (const part of token.matchAll(/[^!|+]+/gu)) {
        const match = matchToken(part[0], search);
        const matches =
            match === undefined ? matchSegments(part[0], search) : [match];
        for (const { word, start, end } of matches) {
            found.push({
                word,
                start: part.index + start,
                end: part.index + end,
            });
        }
    }

    return found;
}

/**
 * The finds in the words of a part written without spaces. A caller's word
 * that the segmenter cuts in two or more is found across those words.
 */
function matchSegments(part: string, search: SearchType): ProfanityMatchType[] {
    if (!unspacedScripts.test(part)) return [];

    const segments = Array.from(search.segmenter.segment(part));
    const found: ProfanityMatchType[] = [];
    let next = 0;
    for (const [position, { segment, index }] of segments.entries()) {
        if (index < next) continue;
        const end = findExtraEnd(segments, position, search);
        if (end !== undefined) {
            const word = toPlainForm(part.slice(index, end));
            if (!search.allowed.has(word)) {
                found.push({ word, start: index, end });
            }
            next = end;
            continue;
        }
        const match = matchToken(segment, search);
        if (match === undefined) continue;
        found.push({
            word: match.word,
            start: index + match.start,
            end: index + match.end,
        });
    }

    return found;
}

/**
 * The index past the longest of the caller's words that starts at the segment
 * at `position` and ends with a segment.
 */
function findExtraEnd(
    segments: readonly Intl.SegmentData[],
    position: number,
    { extra }: SearchType,
): number | undefined {
    let node = extra;
    let found: number | undefined;
    for (let last = position; last < segments.length; last += 1) {
        const { segment, index } = segments[last]!;
        for (const letter of toPlainForm(segment)) {
            const child = node.next.get(letter);
            if (child === undefined) return found;
            node = child;
        }
        if (node.isWord) found = index + segment.length;
    }

    return found;
}

/**
 * The listed word a token holds, with its place in the token. The token is
 * read without its edge punctuation, then without every digit and symbol at
 * its edges, such as the `99` of `shit99`.
 */
function matchToken(
    token: string,
    { indexes, allowed }: SearchType,
): ProfanityMatchType | undefined {
    const spans = [
        trimSpan(token, (character) => edgeSymbols.includes(character)),
        trimSpan(token, (character) => !/[\p{L}\p{M}]/u.test(character)),
    ];
    for (const [start, end] of spans) {
        const part = token.slice(start, end);
        // A number, such as `717s`, or a run of symbols is not a disguise.
        if (!/\p{L}/u.test(part.replace(/s$/iu, ""))) continue;
        const plain = toPlainForm(part);
        if (allowed.has(plain)) return undefined;
        const word = findWord(plain, indexes);
        if (word === undefined) continue;

        return allowed.has(word) ? undefined : { word, start, end };
    }

    return undefined;
}

/** The start and end of `token` without the edge characters `isEdge` takes. */
function trimSpan(
    token: string,
    isEdge: (character: string) => boolean,
): [number, number] {
    let start = 0;
    let end = token.length;
    while (start < end && isEdge(token.charAt(start))) start += 1;
    while (end > start && isEdge(token.charAt(end - 1))) end -= 1;

    return [start, end];
}

/** The listed word that `plain` writes, as it is or disguised. */
function findWord(
    plain: string,
    indexes: readonly WordIndexType[],
): string | undefined {
    const decoded = Array.from(
        plain,
        (character) => disguises[character] ?? character,
    ).join("");
    // `1` stands for `i` or `l`.
    const forms = new Set([
        plain,
        decoded,
        plain.includes("1")
            ? Array.from(plain, (character) =>
                  character === "1" ? "l" : (disguises[character] ?? character),
              ).join("")
            : decoded,
    ]);
    for (const form of forms) {
        for (const index of indexes) {
            const word = form.includes("*")
                ? findWildcard(form, index)
                : index
                      .get(squeeze(form))
                      ?.find((listed) => isStretched(form, listed));
            if (word !== undefined) return word;
        }
    }

    return undefined;
}

/** `word` with each run of one character cut to one. */
function squeeze(word: string): string {
    let squeezed = "";
    let previous = "";
    for (const character of word) {
        if (character !== previous) squeezed += character;
        previous = character;
    }

    return squeezed;
}

/**
 * The first listed word that `form` writes with `*` for some letters. A form
 * under four characters, such as `a*s`, can as well be a product.
 */
function findWildcard(form: string, index: WordIndexType): string | undefined {
    if (form.length < 4 || form.length > maximumWildcardLength) {
        return undefined;
    }

    for (const group of index.values()) {
        const word = group.find(
            (listed) =>
                listed.length === form.length &&
                Array.from(form).every(
                    (character, position) =>
                        character === "*" || character === listed[position],
                ),
        );
        if (word !== undefined) return word;
    }

    return undefined;
}

/**
 * Whether `form` is `listed`, or `listed` with a letter repeated three times
 * or more. Both have the same squeezed form.
 */
function isStretched(form: string, listed: string): boolean {
    let formStart = 0;
    let listedStart = 0;
    while (formStart < form.length) {
        const formEnd = findRunEnd(form, formStart);
        const listedEnd = findRunEnd(listed, listedStart);
        const length = formEnd - formStart;
        const listedLength = listedEnd - listedStart;
        if (length !== listedLength && (length < 3 || length < listedLength)) {
            return false;
        }
        formStart = formEnd;
        listedStart = listedEnd;
    }

    return true;
}

/** The index just past the run of one character that starts at `start`. */
function findRunEnd(word: string, start: number): number {
    let end = start + 1;
    while (end < word.length && word[end] === word[start]) end += 1;

    return end;
}
