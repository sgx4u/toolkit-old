import { splitLinesKeepingBreaks } from "../utils/lines.util.js";
import { getSegmenter } from "../utils/segmenter.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type {
    DiffTextArgumentsType,
    DiffTextPartType,
    DiffTextUnitType,
} from "./diff-text.type.js";

/**
 * The most tokens an edit may insert and delete together before the search
 * for the shortest edit gives up. Its time and memory grow with the square of
 * this number: 3,000 is about 4.5 million steps and 18 MB.
 */
const maximumEditCount = 3_000;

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
 */
export function diffText({
    first,
    second,
    unit = "word",
}: DiffTextArgumentsType): DiffTextPartType[] {
    return mergeDiffParts(
        diffTokens(splitDiffTokens(first, unit), splitDiffTokens(second, unit)),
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

/** Diffs two token lists after the shared prefix and suffix are removed. */
function diffTokens(
    first: readonly string[],
    second: readonly string[],
): DiffTextPartType[] {
    let prefix = 0;
    while (
        prefix < first.length &&
        prefix < second.length &&
        first[prefix] === second[prefix]
    ) {
        prefix += 1;
    }

    let firstEnd = first.length;
    let secondEnd = second.length;
    while (
        firstEnd > prefix &&
        secondEnd > prefix &&
        first[firstEnd - 1] === second[secondEnd - 1]
    ) {
        firstEnd -= 1;
        secondEnd -= 1;
    }

    const parts: DiffTextPartType[] = [];
    if (prefix > 0) {
        parts.push({ type: "equal", text: first.slice(0, prefix).join("") });
    }

    const middle = diffMiddle(
        first.slice(prefix, firstEnd),
        second.slice(prefix, secondEnd),
    );
    for (const part of middle) parts.push(part);

    if (firstEnd < first.length) {
        parts.push({
            type: "equal",
            text: first.slice(firstEnd).join(""),
        });
    }

    return parts;
}

/** The shortest edit of the middle, or one delete and one insert. */
function diffMiddle(
    first: readonly string[],
    second: readonly string[],
): DiffTextPartType[] {
    const shortest =
        first.length === 0 || second.length === 0
            ? undefined
            : findShortestEdit(first, second);

    return (
        shortest ?? [
            { type: "delete", text: first.join("") },
            { type: "insert", text: second.join("") },
        ]
    );
}

/**
 * The shortest edit by the algorithm of Myers, or `undefined` when it needs
 * more than `maximumEditCount` inserts and deletes.
 *
 * `reached[count][index]` is how far into `first` an edit of `count` tokens
 * comes on the diagonal `2 * index - count`, where a diagonal is the position
 * in `first` minus the position in `second`.
 */
function findShortestEdit(
    first: readonly string[],
    second: readonly string[],
): DiffTextPartType[] | undefined {
    const reached: Int32Array[] = [];
    const largestCount = Math.min(
        first.length + second.length,
        maximumEditCount,
    );
    for (let count = 0; count <= largestCount; count += 1) {
        const row = new Int32Array(count + 1);
        const previousRow = reached[count - 1];
        reached.push(row);
        for (let index = 0; index <= count; index += 1) {
            let firstIndex =
                previousRow === undefined
                    ? 0
                    : isInsertBest(previousRow, index)
                      ? (previousRow[index] as number)
                      : (previousRow[index - 1] as number) + 1;
            let secondIndex = firstIndex - (2 * index - count);
            while (
                firstIndex < first.length &&
                secondIndex < second.length &&
                first[firstIndex] === second[secondIndex]
            ) {
                firstIndex += 1;
                secondIndex += 1;
            }

            row[index] = firstIndex;
            if (firstIndex >= first.length && secondIndex >= second.length) {
                return readEdit({ first, second, reached });
            }
        }
    }

    return undefined;
}

/** Whether the best way to the diagonal at `index` ends with an insert. */
function isInsertBest(previousRow: Int32Array, index: number): boolean {
    if (index === 0) return true;
    if (index === previousRow.length) return false;

    return (previousRow[index - 1] as number) < (previousRow[index] as number);
}

/** Walks `reached` back from the end of both lists and returns the parts in order. */
function readEdit({
    first,
    second,
    reached,
}: {
    first: readonly string[];
    second: readonly string[];
    reached: readonly Int32Array[];
}): DiffTextPartType[] {
    const parts: DiffTextPartType[] = [];
    let firstIndex = first.length;
    let secondIndex = second.length;
    for (let count = reached.length - 1; count > 0; count -= 1) {
        const previousRow = reached[count - 1] as Int32Array;
        const index = (firstIndex - secondIndex + count) / 2;
        const isInsert = isInsertBest(previousRow, index);
        const editStart = previousRow[isInsert ? index : index - 1] as number;
        const equalStart = isInsert ? editStart : editStart + 1;
        while (firstIndex > equalStart) {
            firstIndex -= 1;
            secondIndex -= 1;
            parts.push({ type: "equal", text: first[firstIndex] as string });
        }

        if (isInsert) {
            secondIndex -= 1;
            parts.push({ type: "insert", text: second[secondIndex] as string });
        } else {
            firstIndex -= 1;
            parts.push({ type: "delete", text: first[firstIndex] as string });
        }
    }
    while (firstIndex > 0) {
        firstIndex -= 1;
        parts.push({ type: "equal", text: first[firstIndex] as string });
    }

    return parts.reverse();
}

/** Joins neighbouring parts of one type, with delete before insert. */
function mergeDiffParts(
    parts: readonly DiffTextPartType[],
): DiffTextPartType[] {
    const merged: DiffTextPartType[] = [];
    for (const part of parts) {
        if (part.text.length === 0) continue;
        const last = merged[merged.length - 1];
        if (last !== undefined && last.type === part.type) {
            last.text += part.text;
            continue;
        }
        if (
            last !== undefined &&
            last.type === "insert" &&
            part.type === "delete"
        ) {
            const before = merged[merged.length - 2];
            if (before !== undefined && before.type === "delete") {
                before.text += part.text;
            } else {
                merged.splice(merged.length - 1, 0, {
                    type: "delete",
                    text: part.text,
                });
            }
            continue;
        }
        merged.push({ type: part.type, text: part.text });
    }

    return merged;
}
