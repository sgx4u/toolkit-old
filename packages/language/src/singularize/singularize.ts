import { singularForm } from "../utils/inflection.util.js";

/**
 * Returns the English singular of a noun.
 *
 * Uncountable words stay the same. In a phrase the last word is read, or the
 * noun before ` of ` in an `X of Y` phrase. Spaces and punctuation after the
 * noun are kept, as is the caller's casing. A possessive such as `child's`
 * stays. An empty text returns `""`.
 * The word lists cover common words. A word they do not know follows the
 * regular rule.
 * Nothing throws and the input is not mutated.
 *
 * @decision The rules are English only, so there is no `locale` option.
 * @example
 * singularize("cities") // "city"
 * singularize("people") // "person"
 * singularize("sheep") // "sheep"
 * singularize("points of view") // "point of view"
 * @see {@link pluralize} Returns the plural, or the singular when the count is 1.
 * @see {@link isPlural} Reports whether a noun is plural.
 * @see {@link isSingular} Reports whether a noun is singular.
 * @see {@link getIndefiniteArticle} Chooses `a` or `an` for a word.
 */
export function singularize(text: string): string {
    return singularForm(text);
}
