import { countSentences } from "../count-sentences/count-sentences.js";
import { countSyllables } from "../count-syllables/count-syllables.js";
import { countWords } from "../count-words/count-words.js";
import type { ReadabilityScoreType } from "./get-readability-score.type.js";

/**
 * Returns the Flesch reading ease and the Flesch-Kincaid grade of English
 * text.
 *
 * Words and sentences are counted as `countWords` and `countSentences`
 * count them. Syllables are counted as `countSyllables` counts them. Empty
 * text returns both scores as `0`, the same habit as `getReadingTime`.
 * When there are words but no sentence, one sentence is used. Nothing
 * throws and no input is mutated.
 *
 * @example
 * getReadabilityScore("The cat sat.").fleschReadingEase.toFixed(1) // "119.2"
 * getReadabilityScore("") // { fleschReadingEase: 0, fleschKincaidGrade: 0 }
 * @see {@link countSyllables} Counts the syllables these scores divide.
 * @see {@link getReadingTime} Estimates how long the same text takes to read.
 */
export function getReadabilityScore(text: string): ReadabilityScoreType {
    const words = countWords(text);
    if (words === 0) {
        return { fleschReadingEase: 0, fleschKincaidGrade: 0 };
    }

    const sentences = Math.max(1, countSentences(text));
    const syllables = countSyllables(text);
    const wordsPerSentence = words / sentences;
    const syllablesPerWord = syllables / words;

    return {
        fleschReadingEase:
            206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord,
        fleschKincaidGrade:
            0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59,
    };
}
