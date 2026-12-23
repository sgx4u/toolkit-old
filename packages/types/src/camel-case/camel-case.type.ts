import type { ToCaseType } from "../types/words.type.js";

/**
 * A string literal in camel case (`fooBar`), as `toCamelCase` of
 * `@sgx4u/string-toolkit` writes it with its default options.
 *
 * Words split at separators, at a change from lower to upper case, before the
 * last capital of an acronym, and between letters and digits. An apostrophe
 * between letters is dropped. Only ASCII characters and the apostrophe `’`
 * separate words, and only ASCII digits are digits. Any other symbol or space
 * outside ASCII is read as a
 * letter without a case, so it can form a word of its own, where the function
 * drops a symbol such as a dash. So is a combining mark other than the common
 * Latin accents: `"a\u0323"`, an `a` with a separate dot below, becomes two
 * words. A text that is not one literal, or that has 200
 * characters or more, gives `string`. A union is converted member by member.
 *
 * @example
 * type Name = CamelCase<"XMLHttpRequest">;
 * // "xmlHttpRequest"
 *
 * @see {@link PascalCase}
 * @see {@link SnakeCase}
 * @see {@link KebabCase}
 * @see {@link CamelCaseKeys}
 */
export type CamelCase<Text extends string> = ToCaseType<Text, "camel">;
