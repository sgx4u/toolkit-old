import { syllableExceptions } from "../data/syllable-exceptions.data.js";
import { estimateSyllables } from "./estimate-syllables.js";

let exceptions: Map<string, number> | undefined;

/**
 * Counts English syllables in a word or in a text.
 *
 * The count of a word is the one of its first pronunciation in the CMU
 * Pronouncing Dictionary, about 125,000 words. A word the dictionary does
 * not have is counted by its spelling. A word is a run of the letters `A`
 * to `Z`, with or without accents, and an apostrophe between two letters
 * belongs to it. Digits have no syllables. Empty text returns `0`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * countSyllables("hello") // 2
 * countSyllables("the area was created") // 8
 * countSyllables("") // 0
 * @see {@link getReadabilityScore} Uses this count in the Flesch scores.
 * @see {@link countWords} Counts the words of prose.
 */
export function countSyllables(text: string): number {
    const words = text
        .normalize("NFD")
        .toLowerCase()
        .replaceAll("’", "'")
        .match(/[a-z][a-z\p{M}]*(?:'[a-z\p{M}]+)*/gu);
    let count = 0;
    for (const word of words ?? []) count += countWordSyllables(word);

    return count;
}

/** Syllables of one lower-case word whose accents are separate marks. */
function countWordSyllables(word: string): number {
    const plain = word.replace(/\p{M}/gu, "");
    const known = readExceptions().get(plain);
    if (known !== undefined) return known;
    if (plain === word) return estimateSyllables(plain);

    // An accented `e` is spoken, also at the end: `résumé` has three.
    const spoken = word.replace(/e(?:\u0300|\u0301|\u0302)/g, "a");
    return estimateSyllables(spoken.replace(/\p{M}/gu, ""));
}

/** The exception list, built on the first call. */
function readExceptions(): Map<string, number> {
    if (exceptions !== undefined) return exceptions;

    exceptions = new Map();
    for (const [index, list] of syllableExceptions.entries()) {
        for (const word of list.split(" ")) exceptions.set(word, index + 1);
    }

    return exceptions;
}
