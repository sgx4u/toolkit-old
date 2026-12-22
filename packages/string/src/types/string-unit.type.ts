/**
 * The unit a function counts, cuts and indexes text in.
 *
 * `"grapheme"` is what a reader sees as one character, so an emoji or a
 * letter with a combining mark is one. `"codePoint"` is one Unicode code
 * point. `"codeUnit"` is one UTF-16 code unit, the unit of the built-in
 * `length`.
 */
export type StringUnitType = "grapheme" | "codePoint" | "codeUnit";
