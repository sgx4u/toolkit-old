import { toCount } from "../utils/count.util.js";
import { readUnifiedDiff } from "../utils/unified-diff.util.js";
import type { UnifiedDiffFileType } from "../parse-unified-diff/parse-unified-diff.type.js";
import type { UnifiedDiffHunkType } from "../parse-unified-diff/parse-unified-diff.type.js";
import type {
    ApplyUnifiedDiffArgumentsType,
    ApplyUnifiedDiffResultType,
} from "./apply-unified-diff.type.js";

/** One line of the text being patched, with whether a `\n` followed it. */
type ApplyLineType = {
    text: string;
    newline: boolean;
};

/**
 * Applies the hunks of one file to `text`.
 *
 * `patch` is a string or one file from {@link parseUnifiedDiff}. A string
 * with several files is a failure. Each hunk is tried at its stated line,
 * then at the nearest line where its context and removed lines match
 * exactly, searching outward up to `maxOffset` lines. The default searches
 * the whole text. Hunks apply in order and never overlap. Lines end at
 * `\n` only, so a `\r` stays on its line. Each original line keeps whether
 * it ended with `\n`. A line the patch adds takes `\n` when the previous
 * line in the result has `\n`, otherwise when the next remaining original
 * line has `\n`, otherwise when `text` itself ended with `\n`. The
 * `\ No newline at end of file` marker still drops the final newline.
 * An empty or whitespace-only patch is a successful no-op that returns
 * `text` unchanged. Nothing throws and no input is mutated.
 *
 * @returns `{ applied: true, text }` or `{ applied: false, hunkIndex }`.
 * @example
 * applyUnifiedDiff({ text: "a\nb\n", patch: "--- first\n+++ second\n@@ -1,2 +1,2 @@\n a\n-b\n+c\n" })
 * // { applied: true, text: "a\nc\n" }
 * applyUnifiedDiff({ text: "a\n", patch: "not a diff" })
 * // { applied: false, hunkIndex: 0 }
 * @see {@link parseUnifiedDiff} Reads the files of a unified diff.
 * @see {@link formatUnifiedDiff} Writes a unified diff this function can apply.
 */
export function applyUnifiedDiff({
    text,
    patch,
    maxOffset,
}: ApplyUnifiedDiffArgumentsType): ApplyUnifiedDiffResultType {
    if (typeof patch === "string" && patch.trim() === "") {
        return { applied: true, text };
    }
    const file = readPatchFile(patch);
    if (file === undefined) return { applied: false, hunkIndex: 0 };

    const source = splitApplyLines(text);
    const limit =
        maxOffset === undefined ? source.lines.length : toCount(maxOffset);
    let lines = source.lines;
    let lastAppliedEnd = 0;
    let delta = 0;
    let reachedEnd = false;
    for (let hunkIndex = 0; hunkIndex < file.hunks.length; hunkIndex += 1) {
        const hunk = file.hunks[hunkIndex] as UnifiedDiffHunkType;
        const applied = applyHunk(
            lines,
            hunk,
            limit,
            lastAppliedEnd,
            delta,
            source.hadFinalNewline,
        );
        if (applied === undefined) return { applied: false, hunkIndex };
        reachedEnd = applied.reachedEnd;
        delta += applied.lines.length - lines.length;
        lines = applied.lines;
        lastAppliedEnd = applied.end;
    }

    return {
        applied: true,
        text: joinApplyLines(lines, source.hadFinalNewline, file, reachedEnd),
    };
}

/** One file from a patch string or object. */
function readPatchFile(
    patch: string | UnifiedDiffFileType,
): UnifiedDiffFileType | undefined {
    if (typeof patch !== "string") return patch;
    const files = readUnifiedDiff(patch);
    if (files.length !== 1) return undefined;

    return files[0];
}

/** Lines of `text` split on `\n`, keeping `\r` and whether `\n` followed. */
function splitApplyLines(text: string): {
    lines: ApplyLineType[];
    hadFinalNewline: boolean;
} {
    if (text.length === 0) return { lines: [], hadFinalNewline: false };
    const hadFinalNewline = text.endsWith("\n");
    const parts = text.split("\n");
    if (hadFinalNewline) parts.pop();
    const lines = parts.map((part, index) => ({
        text: part,
        newline: hadFinalNewline || index < parts.length - 1,
    }));

    return { lines, hadFinalNewline };
}

/** Applies one hunk, or `undefined` when it does not fit. */
function applyHunk(
    lines: readonly ApplyLineType[],
    hunk: UnifiedDiffHunkType,
    maxOffset: number,
    minimumStart: number,
    delta: number,
    hadFinalNewline: boolean,
): { lines: ApplyLineType[]; end: number; reachedEnd: boolean } | undefined {
    const oldLines = hunk.lines
        .filter((line) => line.type !== "add")
        .map((line) => line.text);
    const stated =
        (hunk.oldLines === 0 ? hunk.oldStart : Math.max(0, hunk.oldStart - 1)) +
        delta;
    const found = findHunk(lines, oldLines, stated, maxOffset, minimumStart);
    if (found === undefined) return undefined;

    const nextLines = [
        ...lines.slice(0, found),
        ...buildNewLines(lines, hunk, found, oldLines.length, hadFinalNewline),
        ...lines.slice(found + oldLines.length),
    ];

    return {
        lines: nextLines,
        end: found + hunk.lines.filter((line) => line.type !== "remove").length,
        reachedEnd: found + oldLines.length === lines.length,
    };
}

/** The new-side lines of a hunk, with endings taken from neighbours. */
function buildNewLines(
    lines: readonly ApplyLineType[],
    hunk: UnifiedDiffHunkType,
    found: number,
    oldCount: number,
    hadFinalNewline: boolean,
): ApplyLineType[] {
    const result: ApplyLineType[] = [];
    let oldIndex = found;
    for (const line of hunk.lines) {
        if (line.type === "remove") {
            oldIndex += 1;
            continue;
        }
        if (line.type === "context") {
            result.push(lines[oldIndex] as ApplyLineType);
            oldIndex += 1;
            continue;
        }
        result.push({
            text: line.text,
            newline:
                line.noNewlineAtEndOfFile === true
                    ? false
                    : addedLineHasNewline(
                          lines,
                          found,
                          oldCount,
                          result,
                          hadFinalNewline,
                      ),
        });
    }

    return result;
}

/** Whether an added line takes `\n` from a neighbour. */
function addedLineHasNewline(
    lines: readonly ApplyLineType[],
    found: number,
    oldCount: number,
    written: readonly ApplyLineType[],
    hadFinalNewline: boolean,
): boolean {
    const previous =
        written[written.length - 1] ??
        (found > 0 ? lines[found - 1] : undefined);
    if (previous !== undefined) return previous.newline;
    const next = lines[found + oldCount];
    if (next !== undefined) return next.newline;

    return hadFinalNewline || lines.length === 0;
}

/** Nearest start where `oldLines` match, searching outward from `stated`. */
function findHunk(
    lines: readonly ApplyLineType[],
    oldLines: readonly string[],
    stated: number,
    maxOffset: number,
    minimumStart: number,
): number | undefined {
    const lastStart = Math.max(0, lines.length - oldLines.length);
    const tryAt = (start: number): boolean =>
        start >= minimumStart &&
        start >= 0 &&
        start <= lastStart &&
        matchesAt(lines, oldLines, start);

    if (tryAt(stated)) return stated;
    for (let offset = 1; offset <= maxOffset; offset += 1) {
        if (tryAt(stated - offset)) return stated - offset;
        if (tryAt(stated + offset)) return stated + offset;
    }

    return undefined;
}

/** Whether `oldLines` match `lines` at `start`. */
function matchesAt(
    lines: readonly ApplyLineType[],
    oldLines: readonly string[],
    start: number,
): boolean {
    for (let index = 0; index < oldLines.length; index += 1) {
        if (lines[start + index]?.text !== oldLines[index]) return false;
    }

    return true;
}

/** Joins lines with each line's own newline and the patch's final-newline rule. */
function joinApplyLines(
    lines: readonly ApplyLineType[],
    hadFinalNewline: boolean,
    file: UnifiedDiffFileType,
    reachedEnd: boolean,
): string {
    if (lines.length === 0) return "";
    let finalNewline = hadFinalNewline;
    const lastHunk = file.hunks[file.hunks.length - 1];
    if (reachedEnd && lastHunk !== undefined) {
        const newSide = lastHunk.lines.filter((line) => line.type !== "remove");
        const lastNew = newSide[newSide.length - 1];
        if (lastNew?.noNewlineAtEndOfFile === true) finalNewline = false;
        else if (lastNew !== undefined) finalNewline = true;
        else finalNewline = true;
    }

    let result = "";
    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index] as ApplyLineType;
        result += line.text;
        if (index < lines.length - 1 || finalNewline) result += "\n";
    }

    return result;
}
