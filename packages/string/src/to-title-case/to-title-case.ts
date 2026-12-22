import { readTextArguments } from "../utils/arguments.util.js";
import { joinTitleCase } from "../utils/case-join.util.js";
import { readLocale } from "../utils/locale.util.js";
import { splitIntoWords } from "../utils/words.util.js";
import type { ToTitleCaseArgumentsType } from "./to-title-case.type.js";

/**
 * Converts the text to title case.
 *
 * The call takes the text itself or one arguments object.
 * `"capitalize-every-word"` capitalizes every word. `"apa"` and `"chicago"`
 * keep a small-word list lowercase unless the word is first or last.
 * Comparison uses the locale. Apostrophes inside a word are kept. An empty
 * string stays empty. Nothing throws and no input is mutated.
 *
 * @example
 * toTitleCase("the lord of the rings") // "The Lord Of The Rings"
 * toTitleCase({ text: "the lord of the rings", style: "apa" }) // "The Lord of the Rings"
 * toTitleCase("don't stop") // "Don't Stop"
 * @see {@link toCapitalCase} Capitalizes every word without a small-word list.
 * @see {@link toSentenceCase} Capitalizes only the first grapheme.
 * @see {@link convertCase} Converts to a case chosen by name.
 * @see {@link splitWords} Splits the text into words.
 */
export function toTitleCase(input: string | ToTitleCaseArgumentsType): string {
    const {
        text,
        locale,
        style = "capitalize-every-word",
        smallWords,
    } = readTextArguments<ToTitleCaseArgumentsType>(input);
    const words = splitIntoWords(text, { keepApostrophes: true });

    return joinTitleCase({
        words,
        locale: readLocale(locale),
        style,
        smallWords,
    });
}
