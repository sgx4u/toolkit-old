import { stopWordLists } from "../data/stop-words.data.js";
import type { LocaleType } from "@sgx4u/string-toolkit";
import { foldText } from "./folding.util.js";
import { readLocale } from "./locale.util.js";

let stopWordSets: Map<string, Set<string>> | undefined;

const localeAliases: Readonly<Record<string, string>> = {
    nb: "no",
    nn: "no",
    in: "id",
    iw: "he",
};

/**
 * The words of `text` that are not stop words of `locale`, in order.
 *
 * Words are split as `countWords` of `@sgx4u/string-toolkit` splits them.
 * In French and Italian a stop word joined with an apostrophe is dropped from the word it stands before.
 * A language without a list keeps every word.
 *
 * @example
 * listContentWords("don't feed the cats", undefined) // ["feed", "cats"]
 * listContentWords("l'eau et le feu", "fr") // ["eau", "feu"]
 */
export function listContentWords(
    text: string,
    locale: LocaleType | undefined,
): string[] {
    const readContentWord = createContentWordReader(locale);
    const words: string[] = [];
    const segmenter = new Intl.Segmenter(readLocale(locale) ?? "en", {
        granularity: "word",
    });
    for (const { segment, isWordLike } of segmenter.segment(text)) {
        if (isWordLike !== true) continue;
        const word = readContentWord(segment);
        if (word !== undefined) words.push(word);
    }

    return words;
}

/**
 * A reader that gives a word of `locale` without its joined stop word, or
 * `undefined` when the word is a stop word.
 *
 * @example
 * createContentWordReader(undefined)("the") // undefined
 * createContentWordReader("fr")("l'eau") // "eau"
 */
export function createContentWordReader(
    locale: LocaleType | undefined,
): (segment: string) => string | undefined {
    const stops = readStopWordSet(locale);

    return (segment) => {
        const word =
            stops?.elides === true
                ? dropElision(segment, stops.words)
                : segment;

        return stops?.words.has(toListForm(word)) === true ? undefined : word;
    };
}

/** The stop words of one language. */
type StopWordsType = {
    /** Whether the language joins a stop word to the next word with `'`. */
    elides: boolean;
    /** The words, in lower case. */
    words: Set<string>;
};

/**
 * The stop words for `locale`, or `undefined` when the language has no
 * list. An omitted or malformed locale uses English.
 */
function readStopWordSet(
    locale: LocaleType | undefined,
): StopWordsType | undefined {
    const tags = readLocale(locale);
    const tag = tags?.[0] ?? "en";
    const language =
        localeAliases[tag.split("-")[0] ?? ""] ?? tag.split("-")[0];
    if (language === undefined) return undefined;

    const words = getStopWordSets().get(language);
    if (words === undefined) return undefined;

    return { elides: language === "fr" || language === "it", words };
}

/** Drops a stop word that an apostrophe joins to `word`, as in `l'eau`. */
function dropElision(word: string, stops: Set<string>): string {
    // The place in the word as written, which the folded form can shorten.
    const end = word.search(/['’]/u);
    if (end === -1 || stops.has(toListForm(word))) return word;

    return stops.has(toListForm(word.slice(0, end)))
        ? word.slice(end + 1)
        : word;
}

/** The form a word has in the lists: folded and in lower case. */
function toListForm(word: string): string {
    return foldText(word).toLowerCase();
}

/** Builds the stop-word maps on first use. */
function getStopWordSets(): Map<string, Set<string>> {
    if (stopWordSets !== undefined) return stopWordSets;

    const sets = new Map<string, Set<string>>();
    for (const [language, list] of Object.entries(stopWordLists)) {
        const words = new Set<string>();
        for (const word of list.split(" ")) {
            if (word.length > 0) words.add(toListForm(word));
        }
        sets.set(language, words);
    }
    stopWordSets = sets;

    return sets;
}
