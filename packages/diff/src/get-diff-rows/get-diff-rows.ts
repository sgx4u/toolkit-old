import { toCount } from "../utils/count.util.js";
import { diffTokens } from "../utils/diff.util.js";
import { splitSegments } from "../utils/segment.util.js";
import type { DiffTextPartType } from "../diff-text/diff-text.type.js";
import type {
    DiffRowSideType,
    DiffRowType,
    GetDiffRowsArgumentsType,
} from "./get-diff-rows.type.js";

/**
 * The most removed and added line pairs of one block that are compared to
 * find similar lines, such as 100 lines against 100.
 */
const maximumPairCount = 10_000;

/** The least share of words two lines have in common to count as similar. */
const minimumSimilarity = 0.5;

/** The words of one line, each with how often it occurs. */
type LineWordsType = {
    counts: Map<string, number>;
    total: number;
};

/**
 * Compares two texts by line and returns the rows of a side by side or inline
 * diff view, with the changed words of each replaced line marked.
 *
 * Each row is `{ type, first, second }`: `"equal"` and `"change"` rows have
 * both sides, a `"delete"` row only `first` and an `"insert"` row only
 * `second`. A side is `{ lineNumber, parts }`. In a `"change"` row the parts
 * are the ones {@link diffText} finds by word between the two lines.
 *
 * Where lines are replaced, the removed and added lines that share at least
 * half of their words are paired, in order. The lines between such pairs are
 * paired by position, and what is left over is deleted or inserted. A block
 * of more than 10,000 possible pairs is paired by position only.
 *
 * A line ends at `\n` or `\r\n`. Line breaks are not compared, so a CRLF and
 * an LF line are equal, and a missing final line break is no change. Two
 * empty texts return `[]`. Above 3,000 inserted and deleted lines, everything
 * between the shared start and the shared end counts as replaced. Nothing
 * throws and no input is mutated.
 *
 * @returns The rows from the top of the texts to the bottom.
 * @example
 * getDiffRows({ first: "a = 1\n", second: "a = 2\n" })
 * // [{ type: "change", first: { lineNumber: 1, parts: [{ type: "equal", text: "a = " }, { type: "delete", text: "1" }] }, second: { lineNumber: 1, parts: [{ type: "equal", text: "a = " }, { type: "insert", text: "2" }] } }]
 * getDiffRows({ first: "a\nb\n", second: "a\nb\nc\n", contextLines: 0 })
 * // [{ type: "insert", second: { lineNumber: 3, parts: [{ type: "insert", text: "c" }] } }]
 * @see {@link diffText} Returns the parts of a comparison without rows.
 * @see {@link formatUnifiedDiff} Writes the difference as a patch.
 */
export function getDiffRows({
    first,
    second,
    contextLines,
}: GetDiffRowsArgumentsType): DiffRowType[] {
    // Made once for all lines, and here so that importing does no work.
    const segmenter = new Intl.Segmenter("en", { granularity: "word" });
    const rows = listRows(
        splitRowLines(first),
        splitRowLines(second),
        segmenter,
    );
    if (contextLines === undefined) return rows;

    return keepContext(rows, toCount(contextLines));
}

/** The lines of `text` without their `\n` or `\r\n`. */
function splitRowLines(text: string): string[] {
    const lines = text.split("\n");
    const last = lines.pop() as string;
    const ended = lines.map((line) =>
        line.endsWith("\r") ? line.slice(0, -1) : line,
    );
    if (last !== "") ended.push(last);

    return ended;
}

/** Every row of the comparison. */
function listRows(
    first: readonly string[],
    second: readonly string[],
    segmenter: Intl.Segmenter,
): DiffRowType[] {
    const rows: DiffRowType[] = [];
    let firstIndex = 0;
    let secondIndex = 0;
    let removed = 0;
    let added = 0;
    const addBlock = (): void => {
        addReplacedRows(rows, {
            first: first.slice(firstIndex, firstIndex + removed),
            second: second.slice(secondIndex, secondIndex + added),
            firstIndex,
            secondIndex,
            segmenter,
        });
        firstIndex += removed;
        secondIndex += added;
        removed = 0;
        added = 0;
    };
    // Every token ends with `\n`, which no line holds, so the parts can be
    // counted in lines.
    for (const part of diffTokens(
        first.map((line) => `${line}\n`),
        second.map((line) => `${line}\n`),
    )) {
        const count = part.text.split("\n").length - 1;
        if (part.type === "delete") removed += count;
        else if (part.type === "insert") added += count;
        else {
            addBlock();
            for (let index = 0; index < count; index += 1) {
                const text = first[firstIndex] as string;
                rows.push({
                    type: "equal",
                    first: toSide(firstIndex, "equal", text),
                    second: toSide(secondIndex, "equal", text),
                });
                firstIndex += 1;
                secondIndex += 1;
            }
        }
    }
    addBlock();

    return rows;
}

/** The changed rows and `contextLines` equal rows on each side of them. */
function keepContext(
    rows: readonly DiffRowType[],
    contextLines: number,
): DiffRowType[] {
    const isKept = new Uint8Array(rows.length);
    let marked = 0;
    for (const [index, row] of rows.entries()) {
        if (row.type === "equal") continue;
        const end = Math.min(rows.length, index + contextLines + 1);
        marked = Math.max(marked, index - contextLines, 0);
        for (; marked < end; marked += 1) isKept[marked] = 1;
    }

    return rows.filter((_row, index) => isKept[index] === 1);
}

/** Adds the rows of one block of removed and added lines. */
function addReplacedRows(
    rows: DiffRowType[],
    {
        first,
        second,
        firstIndex,
        secondIndex,
        segmenter,
    }: {
        first: readonly string[];
        second: readonly string[];
        firstIndex: number;
        secondIndex: number;
        segmenter: Intl.Segmenter;
    },
): void {
    let firstDone = 0;
    let secondDone = 0;
    const ends: [number, number][] = [
        ...findSimilarPairs(first, second, segmenter),
        [first.length, second.length],
    ];
    for (const [firstEnd, secondEnd] of ends) {
        while (firstDone < firstEnd && secondDone < secondEnd) {
            rows.push(
                toChangeRow(
                    [firstIndex + firstDone, first[firstDone] as string],
                    [secondIndex + secondDone, second[secondDone] as string],
                    segmenter,
                ),
            );
            firstDone += 1;
            secondDone += 1;
        }
        for (; firstDone < firstEnd; firstDone += 1) {
            const text = first[firstDone] as string;
            rows.push({
                type: "delete",
                first: toSide(firstIndex + firstDone, "delete", text),
            });
        }
        for (; secondDone < secondEnd; secondDone += 1) {
            const text = second[secondDone] as string;
            rows.push({
                type: "insert",
                second: toSide(secondIndex + secondDone, "insert", text),
            });
        }
        if (firstEnd < first.length && secondEnd < second.length) {
            rows.push(
                toChangeRow(
                    [firstIndex + firstEnd, first[firstEnd] as string],
                    [secondIndex + secondEnd, second[secondEnd] as string],
                    segmenter,
                ),
            );
            firstDone += 1;
            secondDone += 1;
        }
    }
}

/** A side whose whole line is one part. */
function toSide(
    index: number,
    type: DiffTextPartType["type"],
    text: string,
): DiffRowSideType {
    return {
        lineNumber: index + 1,
        parts: text === "" ? [] : [{ type, text }],
    };
}

/**
 * The pairs of similar lines with the highest total similarity that keep the
 * order of both sides, as `[firstIndex, secondIndex]`.
 */
function findSimilarPairs(
    first: readonly string[],
    second: readonly string[],
    segmenter: Intl.Segmenter,
): [number, number][] {
    const pairCount = first.length * second.length;
    if (pairCount === 0 || pairCount > maximumPairCount) return [];

    const firstWords = first.map((line) => countWords(line, segmenter));
    const secondWords = second.map((line) => countWords(line, segmenter));
    const width = second.length + 1;
    const scores = new Float64Array((first.length + 1) * width);
    const isPaired = new Uint8Array(scores.length);
    for (let row = first.length - 1; row >= 0; row -= 1) {
        for (let column = second.length - 1; column >= 0; column -= 1) {
            const cell = row * width + column;
            let best = Math.max(
                scores[cell + width] as number,
                scores[cell + 1] as number,
            );
            const similarity = getSimilarity(
                firstWords[row] as LineWordsType,
                secondWords[column] as LineWordsType,
            );
            const paired = (scores[cell + width + 1] as number) + similarity;
            if (similarity >= minimumSimilarity && paired > best) {
                best = paired;
                isPaired[cell] = 1;
            }
            scores[cell] = best;
        }
    }

    const pairs: [number, number][] = [];
    let row = 0;
    let column = 0;
    while (row < first.length && column < second.length) {
        const cell = row * width + column;
        if (isPaired[cell] === 1) {
            pairs.push([row, column]);
            row += 1;
            column += 1;
        } else if (scores[cell] === scores[cell + width]) row += 1;
        else column += 1;
    }

    return pairs;
}

/** A row of one line that replaced another, with the changed words marked. */
function toChangeRow(
    [firstIndex, firstText]: [number, string],
    [secondIndex, secondText]: [number, string],
    segmenter: Intl.Segmenter,
): DiffRowType {
    const parts = diffTokens(
        splitSegments(firstText, segmenter),
        splitSegments(secondText, segmenter),
    );

    return {
        type: "change",
        first: {
            lineNumber: firstIndex + 1,
            parts: parts.filter((part) => part.type !== "insert"),
        },
        second: {
            lineNumber: secondIndex + 1,
            parts: parts
                .filter((part) => part.type !== "delete")
                .map((part) => ({ ...part })),
        },
    };
}

/** Counts the words and marks of a line, without its spaces. */
function countWords(line: string, segmenter: Intl.Segmenter): LineWordsType {
    const counts = new Map<string, number>();
    let total = 0;
    for (const { segment } of segmenter.segment(line)) {
        if (segment.trim() === "") continue;
        counts.set(segment, (counts.get(segment) ?? 0) + 1);
        total += 1;
    }

    return { counts, total };
}

/** The share of words two lines have in common, from `0` to `1`. */
function getSimilarity(first: LineWordsType, second: LineWordsType): number {
    if (first.total === 0 || second.total === 0) return 0;
    const [smaller, larger] =
        first.counts.size <= second.counts.size
            ? [first, second]
            : [second, first];
    let shared = 0;
    for (const [word, count] of smaller.counts) {
        shared += Math.min(count, larger.counts.get(word) ?? 0);
    }

    return (2 * shared) / (first.total + second.total);
}
