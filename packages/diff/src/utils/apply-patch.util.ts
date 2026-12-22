import { toCount } from "./count.util.js";
import { readUnifiedDiff } from "./unified-diff.util.js";
import type {
    ApplyUnifiedDiffArgumentsType,
    ApplyUnifiedDiffResultType,
} from "../apply-unified-diff/apply-unified-diff.type.js";
import type {
    UnifiedDiffFileType,
    UnifiedDiffHunkType,
} from "../parse-unified-diff/parse-unified-diff.type.js";

/** One line of the text being patched, with whether a `\n` followed it. */
type ApplyLineType = {
    text: string;
    newline: boolean;
};

/** Applies the patch to `text`, or takes it back when `isReversed` is `true`. */
export function applyPatch({
    text,
    patch,
    maxOffset,
    isReversed,
}: ApplyUnifiedDiffArgumentsType & {
    isReversed: boolean;
}): ApplyUnifiedDiffResultType {
    if (typeof patch === "string" && patch.trim() === "") {
        return { applied: true, text };
    }
    const read = readPatchFile(patch);
    if (typeof read === "number") return { applied: false, hunkIndex: read };

    const hunks = isReversed ? read.hunks.map(reverseHunk) : read.hunks;
    if (!takesCrlfEndings(text, hunks)) {
        return applyHunks(text, hunks, maxOffset);
    }
    const result = applyHunks(text.replaceAll("\r\n", "\n"), hunks, maxOffset);
    if (!result.applied) return result;

    return { applied: true, text: result.text.replaceAll("\n", "\r\n") };
}

/**
 * The one file of a patch, or the index of the hunk that makes it unusable.
 */
function readPatchFile(
    patch: string | UnifiedDiffFileType,
): UnifiedDiffFileType | number {
    let file: UnifiedDiffFileType;
    if (typeof patch === "string") {
        const [first, ...others] = readUnifiedDiff(patch);
        if (first === undefined || others.length > 0) return 0;
        if (first.brokenHunkIndex !== undefined) return first.brokenHunkIndex;
        file = first.file;
    } else {
        const shortIndex = patch.hunks.findIndex(isShortHunk);
        if (shortIndex >= 0) return shortIndex;
        file = patch;
    }
    // A binary change has no lines to apply.
    if (file.isBinary === true && file.hunks.length === 0) return 0;

    return file;
}

/** Whether a hunk object has fewer lines than one of its counts states. */
function isShortHunk({
    oldLines,
    newLines,
    lines,
}: UnifiedDiffHunkType): boolean {
    return (
        lines.filter((line) => line.type !== "add").length < oldLines ||
        lines.filter((line) => line.type !== "remove").length < newLines
    );
}

/** The hunk that turns the new side back into the old side. */
function reverseHunk(hunk: UnifiedDiffHunkType): UnifiedDiffHunkType {
    return {
        oldStart: hunk.newStart,
        oldLines: hunk.newLines,
        newStart: hunk.oldStart,
        newLines: hunk.oldLines,
        heading: hunk.heading,
        lines: hunk.lines.map((line) => ({
            ...line,
            type:
                line.type === "add"
                    ? "remove"
                    : line.type === "remove"
                      ? "add"
                      : "context",
        })),
    };
}

/**
 * Whether the line ends of `text` are all `\r\n` and the hunks are written
 * without them. A patch with no old line, or with a `\r` on a line, says
 * itself which line ends it means.
 */
function takesCrlfEndings(
    text: string,
    hunks: readonly UnifiedDiffHunkType[],
): boolean {
    return (
        text.includes("\r\n") &&
        !/(?<!\r)\n/u.test(text) &&
        hunks.some((hunk) =>
            hunk.lines.some(
                (line) =>
                    line.type !== "add" && line.noNewlineAtEndOfFile !== true,
            ),
        ) &&
        hunks.every((hunk) =>
            hunk.lines.every((line) => !line.text.endsWith("\r")),
        )
    );
}

/** Applies the hunks in order, or gives the index of the first that fails. */
function applyHunks(
    text: string,
    hunks: readonly UnifiedDiffHunkType[],
    maxOffset: number | undefined,
): ApplyUnifiedDiffResultType {
    const source = splitApplyLines(text);
    const limit =
        maxOffset === undefined ? source.lines.length : toCount(maxOffset);
    let lines = source.lines;
    let lastAppliedEnd = 0;
    let delta = 0;
    let reachedEnd = false;
    for (let hunkIndex = 0; hunkIndex < hunks.length; hunkIndex += 1) {
        const hunk = hunks[hunkIndex] as UnifiedDiffHunkType;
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
        text: joinApplyLines(lines, source.hadFinalNewline, hunks, reachedEnd),
    };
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
    hunks: readonly UnifiedDiffHunkType[],
    reachedEnd: boolean,
): string {
    if (lines.length === 0) return "";
    let finalNewline = hadFinalNewline;
    const lastHunk = hunks[hunks.length - 1];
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
