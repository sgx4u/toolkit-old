import { toTrainCase } from "../to-train-case/to-train-case.js";
import { isConvertedForm } from "../utils/case-check.util.js";

/**
 * Reports whether the text is already train case.
 *
 * The text is train case when it is non-empty and converting it produces
 * the same string with some setting of `keepConsecutiveUppercase` and
 * `mergeAmbiguousCharacters`, so `Vue3-App` and `User-ID` pass. An empty
 * string returns `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isTrainCase("Xml-Http-Request") // true
 * isTrainCase("foo-bar") // false
 * isTrainCase("User-ID") // true
 * @see {@link toTrainCase} Converts text to train case.
 * @see {@link isKebabCase} Reports whether the text is already kebab case.
 * @see {@link isPascalCase} Reports whether the text is already pascal case.
 */
export function isTrainCase(text: string): boolean {
    if (text.length === 0) return false;

    return isConvertedForm({
        text,
        convert: (options) => toTrainCase(options),
    });
}
