import { readTextArguments } from "../utils/arguments.util.js";
import { trimUnits } from "../utils/trim.util.js";
import type { TrimEndArgumentsType } from "./trim-end.type.js";

/**
 * Trims graphemes from the end of `text`.
 *
 * The call takes the bare text or one arguments object. With no
 * `characters`, Unicode whitespace is removed. Otherwise each grapheme of
 * `characters` is trimmed. The start is left as it is. Nothing throws and no
 * input is mutated.
 *
 * @example
 * trimEnd("  hello  ") // "  hello"
 * trimEnd({ text: "helloxx", characters: "x" }) // "hello"
 * trimEnd("") // ""
 * @see {@link trim} Trims graphemes from both ends.
 * @see {@link trimStart} Trims graphemes from the start.
 */
export function trimEnd(input: string | TrimEndArgumentsType): string {
    const { text, characters } = readTextArguments<TrimEndArgumentsType>(input);

    return trimUnits(text, characters, false, true);
}
