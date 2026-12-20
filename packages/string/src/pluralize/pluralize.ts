import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { pluralForm, singularForm } from "../utils/inflection.util.js";
import type { PluralizeArgumentsType } from "./pluralize.type.js";

/**
 * Returns the English singular or plural of a noun.
 *
 * The call takes the noun itself or one arguments object. Count `1`
 * returns the singular. Every other count returns the plural, including
 * `0`. The word is reduced to a singular before it is pluralized, so a
 * plural input is not pluralized twice. Uncountable words stay the same.
 * An empty text returns `""`. Nothing throws and the input is not mutated.
 *
 * @decision The rules are English only, so there is no `locale` option.
 * @example
 * pluralize("city") // "cities"
 * pluralize({ text: "child", count: 1 }) // "child"
 * pluralize({ text: "child", count: 2 }) // "children"
 * pluralize("sheep") // "sheep"
 * @see {@link singularize} Returns the singular.
 * @see {@link isPlural} Reports whether a noun is plural.
 * @see {@link isSingular} Reports whether a noun is singular.
 * @see {@link getIndefiniteArticle} Chooses `a` or `an` for a word.
 */
export function pluralize(input: string | PluralizeArgumentsType): string {
    const { text, count = 2 } =
        readTextArguments<PluralizeArgumentsType>(input);
    if (text.length === 0) return "";
    if (toCount(count) === 1) return singularForm(text);

    return pluralForm(text);
}
