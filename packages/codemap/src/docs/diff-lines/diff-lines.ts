import type { DiffLineType } from "./diff-lines.type.js";

/** How many unchanged lines a diff shows around a change. */
const CONTEXT = 1;

/** Compares two lists of lines by their longest common part. */
export function diffLines(
    before: readonly string[],
    after: readonly string[],
): DiffLineType[] {
    // lengths[i][j] is the length of the longest common part of before[i…] and after[j…].
    const lengths = Array.from({ length: before.length + 1 }, () =>
        new Array<number>(after.length + 1).fill(0),
    );
    const at = (row: number, column: number): number =>
        lengths[row]?.[column] ?? 0;

    for (let row = before.length - 1; row >= 0; row -= 1) {
        for (let column = after.length - 1; column >= 0; column -= 1) {
            (lengths[row] as number[])[column] =
                before[row] === after[column]
                    ? at(row + 1, column + 1) + 1
                    : Math.max(at(row + 1, column), at(row, column + 1));
        }
    }

    const lines: DiffLineType[] = [];
    let row = 0;
    let column = 0;
    while (row < before.length || column < after.length) {
        const removed = before[row];
        const added = after[column];
        if (removed !== undefined && removed === added) {
            lines.push({ kind: "same", text: removed });
            row += 1;
            column += 1;
        } else if (
            removed !== undefined &&
            (added === undefined || at(row + 1, column) >= at(row, column + 1))
        ) {
            lines.push({ kind: "removed", text: removed });
            row += 1;
        } else {
            lines.push({ kind: "added", text: added as string });
            column += 1;
        }
    }
    return lines;
}

/** Writes a comparison as a unified diff, with one unchanged line around each change. */
export function formatUnifiedDiff(
    lines: readonly DiffLineType[],
    names: { before: string; after: string },
): string[] {
    const shown = lines.map((_, index) =>
        lines
            .slice(Math.max(0, index - CONTEXT), index + CONTEXT + 1)
            .some(({ kind }) => kind !== "same"),
    );

    const hunks: string[] = [];
    let beforeLine = 1;
    let afterLine = 1;
    for (const [index, { kind }] of lines.entries()) {
        if (shown[index] === true && shown[index - 1] !== true) {
            const end = shown.indexOf(false, index);
            const hunk = lines.slice(index, end === -1 ? lines.length : end);
            hunks.push(
                `@@ -${formatRange(beforeLine, hunk, "added")} +${formatRange(afterLine, hunk, "removed")} @@`,
                ...hunk.map((line) => `${PREFIXES[line.kind]}${line.text}`),
            );
        }
        beforeLine += kind === "added" ? 0 : 1;
        afterLine += kind === "removed" ? 0 : 1;
    }

    return hunks.length === 0
        ? []
        : [`--- ${names.before}`, `+++ ${names.after}`, ...hunks];
}

const PREFIXES: Readonly<Record<DiffLineType["kind"], string>> = {
    same: " ",
    removed: "-",
    added: "+",
};

/** The start and length of a hunk on one side, without the lines only the other side has. */
function formatRange(
    start: number,
    hunk: readonly DiffLineType[],
    otherSide: "removed" | "added",
): string {
    const length = hunk.filter(({ kind }) => kind !== otherSide).length;
    return `${length === 0 ? start - 1 : start},${length}`;
}
