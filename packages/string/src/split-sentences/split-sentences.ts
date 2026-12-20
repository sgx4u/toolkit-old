import { readTextArguments } from "../utils/arguments.util.js";
import { readLocale } from "../utils/locale.util.js";
import { splitSentenceTexts } from "../utils/prose.util.js";
import type { SplitSentencesArgumentsType } from "./split-sentences.type.js";

/**
 * Splits text into sentences with `Intl.Segmenter` and trims each one.
 *
 * The call takes the text itself or one arguments object. Empty segments
 * are dropped, so empty text and text that is only whitespace give `[]`.
 * Without a locale, or with a tag `Intl` refuses, the segmenter uses
 * `"en"`. The result is a separate array. Nothing throws and no input is
 * mutated.
 *
 * @example
 * splitSentences("Hello. World.") // ["Hello.", "World."]
 * splitSentences("") // []
 * splitSentences("   ") // []
 * @see {@link countSentences} Counts the sentences of the same split.
 * @see {@link countWords} Counts the words of the same prose.
 */
export function splitSentences(
    input: string | SplitSentencesArgumentsType,
): string[] {
    const { text, locale } =
        readTextArguments<SplitSentencesArgumentsType>(input);

    return splitSentenceTexts(text, readLocale(locale));
}
