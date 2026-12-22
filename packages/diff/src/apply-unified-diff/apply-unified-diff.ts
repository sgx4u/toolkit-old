import { applyPatch } from "../utils/apply-patch.util.js";
import type {
    ApplyUnifiedDiffArgumentsType,
    ApplyUnifiedDiffResultType,
} from "./apply-unified-diff.type.js";

/**
 * Applies the hunks of one file to `text`.
 *
 * `patch` is a string or one file from {@link parseUnifiedDiff}. A string
 * with several files is a failure. Each hunk is tried at its stated line,
 * then at the nearest line where its context and removed lines match
 * exactly, searching outward up to `maxOffset` lines. The default searches
 * the whole text. Hunks apply in order and never overlap. Lines end at
 * `\n` only, so a `\r` stays on its line. When every line end of `text` is
 * `\r\n` and no line of the patch ends with `\r`, both an LF and a CRLF patch
 * apply, and the result keeps `\r\n`. A patch with no context or removed line
 * is applied as written. Each original line keeps whether
 * it ended with `\n`. A line the patch adds takes `\n` when the previous
 * line in the result has `\n`, otherwise when the next remaining original
 * line has `\n`, otherwise when `text` itself ended with `\n`. The
 * `\ No newline at end of file` marker still drops the final newline.
 * An empty or whitespace-only patch is a successful no-op that returns
 * `text` unchanged. A patch of hunks only, with no `---` and `+++` lines, is
 * one file.
 *
 * A patch is never applied in part. A hunk with more lines than its header
 * states is read to its end. A string fails at a hunk whose header cannot be
 * read, at a hunk with fewer lines than stated (unless both sides miss the
 * same number and a header or the end follows), and at a hunk followed by
 * `+` or `-` lines that belong to none. A file object fails at a hunk with
 * fewer lines than `oldLines` or `newLines`. A binary change with no hunk
 * fails. Nothing throws and no input is mutated.
 *
 * @returns `{ applied: true, text }` or `{ applied: false, hunkIndex }`.
 * @example
 * applyUnifiedDiff({ text: "a\nb\n", patch: "--- first\n+++ second\n@@ -1,2 +1,2 @@\n a\n-b\n+c\n" })
 * // { applied: true, text: "a\nc\n" }
 * applyUnifiedDiff({ text: "a\n", patch: "not a diff" })
 * // { applied: false, hunkIndex: 0 }
 * @see {@link revertUnifiedDiff} Takes a patch back.
 * @see {@link parseUnifiedDiff} Reads the files of a unified diff.
 * @see {@link formatUnifiedDiff} Writes a unified diff this function can apply.
 */
export function applyUnifiedDiff(
    options: ApplyUnifiedDiffArgumentsType,
): ApplyUnifiedDiffResultType {
    return applyPatch({ ...options, isReversed: false });
}
