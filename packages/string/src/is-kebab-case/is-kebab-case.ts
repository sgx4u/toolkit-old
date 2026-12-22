import { toKebabCase } from "../to-kebab-case/to-kebab-case.js";
import { isConvertedForm } from "../utils/case-check.util.js";

/**
 * Reports whether the text is already kebab case.
 *
 * The text is kebab case when it is non-empty and converting it produces
 * the same string with some setting of `keepConsecutiveUppercase` and
 * `mergeAmbiguousCharacters`, so `h1` and `h-1` both pass. An empty string
 * returns `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isKebabCase("xml-http-request") // true
 * isKebabCase("fooBar") // false
 * isKebabCase("foo") // true
 * @see {@link toKebabCase} Converts text to kebab case.
 * @see {@link isSnakeCase} Reports whether the text is already snake case.
 * @see {@link isTrainCase} Reports whether the text is already train case.
 */
export function isKebabCase(text: string): boolean {
    if (text.length === 0) return false;

    return isConvertedForm({
        text,
        convert: (options) => toKebabCase(options),
    });
}
