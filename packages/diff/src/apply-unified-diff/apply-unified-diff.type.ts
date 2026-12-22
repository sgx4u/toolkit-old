import type { UnifiedDiffFileType } from "../parse-unified-diff/parse-unified-diff.type.js";

export type ApplyUnifiedDiffArgumentsType = {
    /** Text the hunks are applied to. */
    text: string;
    /**
     * Unified diff of one file, as text or as one file from
     * {@link parseUnifiedDiff}. A string with several files is a failure.
     */
    patch: string | UnifiedDiffFileType;
    /**
     * How far a hunk may search for its context from where it is expected:
     * its stated line, moved by as much as the hunk before it was.
     * The default searches the whole text.
     */
    maxOffset?: number;
};

/** Result of {@link applyUnifiedDiff}. */
export type ApplyUnifiedDiffResultType =
    | {
          /** `true` when every hunk was applied. */
          applied: true;
          /** Text after the hunks. */
          text: string;
      }
    | {
          /** `false` when a hunk does not fit. */
          applied: false;
          /** Index of the first hunk that does not fit. */
          hunkIndex: number;
      };
