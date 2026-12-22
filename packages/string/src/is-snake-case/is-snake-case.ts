import { toSnakeCase } from "../to-snake-case/to-snake-case.js";
import { isConvertedForm } from "../utils/case-check.util.js";

/**
 * Reports whether the text is already snake case.
 *
 * The text is snake case when it is non-empty and converting it produces
 * the same string with some setting of `keepConsecutiveUppercase` and
 * `mergeAmbiguousCharacters`, so `sha256` and `user_id2` pass. An empty
 * string returns `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isSnakeCase("foo_bar") // true
 * isSnakeCase("fooBar") // false
 * isSnakeCase("sha256") // true
 * @see {@link toSnakeCase} Converts text to snake case.
 * @see {@link isCamelCase} Reports whether the text is already camel case.
 * @see {@link isKebabCase} Reports whether the text is already kebab case.
 * @see {@link isConstantCase} Reports whether the text is already constant case.
 */
export function isSnakeCase(text: string): boolean {
    if (text.length === 0) return false;

    return isConvertedForm({
        text,
        convert: (options) => toSnakeCase(options),
    });
}
