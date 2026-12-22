import { singularForm } from "../utils/inflection.util.js";

/**
 * Returns the English singular of a noun.
 *
 * Uncountable words stay the same. In a phrase the last word is read. The
 * caller's casing is kept. An empty
 * text returns `""`. Nothing throws and the input is not mutated.
 *
 * @decision The rules are English only, so there is no `locale` option.
 * @example
 * singularize("cities") // "city"
 * singularize("people") // "person"
 * singularize("sheep") // "sheep"
 * @see {@link pluralize} Returns the plural, or the singular when the count is 1.
 * @see {@link isPlural} Reports whether a noun is plural.
 * @see {@link isSingular} Reports whether a noun is singular.
 * @see {@link getIndefiniteArticle} Chooses `a` or `an` for a word.
 */
export function singularize(text: string): string {
    return singularForm(text);
}
