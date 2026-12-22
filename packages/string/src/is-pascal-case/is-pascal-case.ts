import { toPascalCase } from "../to-pascal-case/to-pascal-case.js";
import { isConvertedForm } from "../utils/case-check.util.js";
import { splitIntoUnits } from "../utils/units.util.js";

const separatorExpression = /[\p{P}\p{Z}\s]/u;

/**
 * Reports whether the text is already pascal case.
 *
 * The text is pascal case when it is non-empty, has no punctuation or
 * whitespace, converting it produces the same string with some setting of
 * `keepConsecutiveUppercase` and `mergeAmbiguousCharacters`, and the first
 * grapheme is an upper-case letter. So `XMLHttpRequest` and `Sha256` pass.
 * An empty string returns `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isPascalCase("FooBar") // true
 * isPascalCase("fooBar") // false
 * isPascalCase("XMLHttpRequest") // true
 * @see {@link toPascalCase} Converts text to pascal case.
 * @see {@link isCamelCase} Reports whether the text is already camel case.
 * @see {@link isTrainCase} Reports whether the text is already train case.
 */
export function isPascalCase(text: string): boolean {
    if (text.length === 0) return false;
    if (separatorExpression.test(text)) return false;
    if (
        !isConvertedForm({
            text,
            convert: (options) => toPascalCase(options),
        })
    ) {
        return false;
    }

    const first = splitIntoUnits(text)[0];
    if (
        first === undefined ||
        first !== first.toUpperCase() ||
        first === first.toLowerCase()
    ) {
        return false;
    }

    return true;
}
