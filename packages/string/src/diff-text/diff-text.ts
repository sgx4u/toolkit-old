import { diffTokens } from "../utils/diff.util.js";
import { splitLinesKeepingBreaks } from "../utils/lines.util.js";
import { getSegmenter } from "../utils/segmenter.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type {
    DiffTextArgumentsType,
    DiffTextPartType,
    DiffTextUnitType,
} from "./diff-text.type.js";

/**
 * Compares two texts and returns the parts in order.
 *
 * Each part is `{ type, text }` with `type` `"equal"`, `"insert"` or
 * `"delete"`. Joining every equal and delete text gives `first` exactly.
 * Joining every equal and insert text gives `second` exactly. Neighbouring
 * parts of one type are merged, and a delete is written before an insert.
 * A space or a punctuation mark is a token of its own when words are
 * compared, and a line keeps its break when lines are. The edit is the
 * shortest one up to 3,000 inserted and deleted tokens. Above that, everything
 * between the shared start and the shared end is one delete and one insert.
 * Two empty texts return `[]`. Nothing throws and no input is mutated.
 *
 * @example
 * diffText({ first: "a b", second: "a c" })
 * // [{ type: "equal", text: "a " }, { type: "delete", text: "b" }, { type: "insert", text: "c" }]
 * diffText({ first: "cat", second: "car", unit: "grapheme" })
 * // [{ type: "equal", text: "ca" }, { type: "delete", text: "t" }, { type: "insert", text: "r" }]
 * @see {@link getLongestCommonSubsequence} Returns the longest shared subsequence.
 * @see {@link splitLines} Splits the same line breaks.
 * @see {@link splitGraphemes} Splits grapheme clusters.
 * @see {@link formatUnifiedDiff} Writes the unified diff of two texts by line.
 */
export function diffText({
    first,
    second,
    unit = "word",
}: DiffTextArgumentsType): DiffTextPartType[] {
    return diffTokens(
        splitDiffTokens(first, unit),
        splitDiffTokens(second, unit),
    );
}

/** Splits `text` into the tokens of `unit`, keeping every character. */
function splitDiffTokens(text: string, unit: DiffTextUnitType): string[] {
    if (text.length === 0) return [];
    if (unit === "line") return splitLinesKeepingBreaks(text);
    if (unit === "word") return splitWordsKeepingAll(text);

    return splitIntoUnits(text);
}

/** Word-segmenter tokens, including spaces and punctuation. */
function splitWordsKeepingAll(text: string): string[] {
    const tokens: string[] = [];
    for (const { segment } of getSegmenter("word").segment(text)) {
        tokens.push(segment);
    }

    return tokens;
}
