import { convertProgrammingCase } from "../utils/case-convert.util.js";
import type { ToCamelCaseArgumentsType } from "./to-camel-case.type.js";

/**
 * Converts the text to camel case (`fooBar`).
 *
 * The call takes the text itself or one arguments object. Words come from
 * `splitWords`. Separators are removed. An empty string stays empty. When
 * `keepConsecutiveUppercase` is `true`, an acronym such as `ID` stays in
 * uppercase. When `mergeAmbiguousCharacters` is `true`, `V1.2` becomes
 * `v12`. Nothing throws and no input is mutated.
 *
 * @example
 * toCamelCase("foo bar") // "fooBar"
 * toCamelCase("XMLHttpRequest") // "xmlHttpRequest"
 * toCamelCase("userID") // "userId"
 * toCamelCase({ text: "userID", keepConsecutiveUppercase: true }) // "userID"
 * toCamelCase({ text: "V1.2", mergeAmbiguousCharacters: true }) // "v12"
 * @see {@link toPascalCase} Converts to pascal case.
 * @see {@link toSnakeCase} Converts to snake case.
 * @see {@link toKebabCase} Converts to kebab case.
 * @see {@link convertCase} Converts to a case chosen by name.
 * @see {@link isCamelCase} Reports whether the text is already camel case.
 * @see {@link splitWords} Splits the text into the words this function joins.
 */
export function toCamelCase(input: string | ToCamelCaseArgumentsType): string {
    return convertProgrammingCase(input, "camel");
}
