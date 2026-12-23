import { applyPatch } from "../utils/apply-patch.util.js";
import type {
    ApplyUnifiedDiffArgumentsType,
    ApplyUnifiedDiffResultType,
} from "../apply-unified-diff/apply-unified-diff.type.js";

/**
 * Takes the hunks of one file back out of `text`, which gives the text as it
 * was before the patch.
 *
 * `text` is the patched text, and `patch` is the patch that made it, not a
 * reversed one. The added and context lines of each hunk must be in `text`,
 * and the removed lines are put back. Everything else is as in
 * {@link applyUnifiedDiff}: the patch forms, the search up to `maxOffset`
 * lines, `\r\n` line ends, and the patches that fail. A missing final line
 * break of the old text comes back. Nothing throws and no input is mutated.
 *
 * @returns `{ applied: true, text }` or `{ applied: false, hunkIndex }`.
 * @example
 * revertUnifiedDiff({ text: "a\nc\n", patch: "@@ -1,2 +1,2 @@\n a\n-b\n+c\n" })
 * // { applied: true, text: "a\nb\n" }
 * revertUnifiedDiff({ text: "a\nb\n", patch: "@@ -1,2 +1,2 @@\n a\n-b\n+c\n" })
 * // { applied: false, hunkIndex: 0 }
 * @see {@link applyUnifiedDiff} Applies a patch.
 * @see {@link formatUnifiedDiff} Writes a patch this function can take back.
 */
export function revertUnifiedDiff(
    options: ApplyUnifiedDiffArgumentsType,
): ApplyUnifiedDiffResultType {
    return applyPatch({ ...options, isReversed: true });
}
