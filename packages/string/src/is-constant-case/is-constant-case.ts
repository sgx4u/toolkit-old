import { toConstantCase } from "../to-constant-case/to-constant-case.js";
import { isConvertedForm } from "../utils/case-check.util.js";

/**
 * Reports whether the text is already constant case.
 *
 * The text is constant case when it is non-empty and converting it produces
 * the same string with some setting of `keepConsecutiveUppercase` and
 * `mergeAmbiguousCharacters`, so `SHA256` and `HTTP2_PORT` pass. An empty
 * string returns `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isConstantCase("FOO_BAR") // true
 * isConstantCase("foo_bar") // false
 * isConstantCase("SHA256") // true
 * @see {@link toConstantCase} Converts text to constant case.
 * @see {@link isSnakeCase} Reports whether the text is already snake case.
 * @see {@link isUpperCase} Reports whether the text is already upper case.
 */
export function isConstantCase(text: string): boolean {
    if (text.length === 0) return false;

    return isConvertedForm({
        text,
        convert: (options) => toConstantCase(options),
    });
}
