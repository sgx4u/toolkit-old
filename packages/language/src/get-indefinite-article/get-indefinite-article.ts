import { englishArticle } from "../utils/inflection.util.js";

/**
 * Returns the English indefinite article for a word.
 *
 * The choice follows pronunciation. `honour` takes `an` because the `h` is
 * silent. `unicorn` takes `a` because it starts with a "you" sound. `8`
 * takes `an`. `FBI` takes `an` because the letter name starts with a vowel
 * sound. A common acronym that is said as a word follows the word, so
 * `NASA` takes `a`. Any other word in capitals is read letter by letter too,
 * because it cannot be told from an initialism: `SALE` takes `an`, as `S` is
 * said "ess". Give a shouted word in lower case. A word or acronym that the
 * lists do not know follows the regular rule: its first letter decides. An
 * empty text takes `a`. Nothing throws and the input is not mutated.
 *
 * @decision The rules are English only, so there is no `locale` option.
 * @example
 * getIndefiniteArticle("apple") // "an"
 * getIndefiniteArticle("honour") // "an"
 * getIndefiniteArticle("unicorn") // "a"
 * getIndefiniteArticle("FBI") // "an"
 * getIndefiniteArticle("NASA") // "a"
 * @see {@link pluralize} Returns the plural of a noun.
 * @see {@link singularize} Returns the singular of a noun.
 */
export function getIndefiniteArticle(text: string): string {
    return englishArticle(text);
}
