# Function reference

Every function `@sgx4u/diff-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                | What it does                                                                                                                                |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [`applyUnifiedDiff`](./src/apply-unified-diff/apply-unified-diff.ts)    | Applies the hunks of one file to `text`.                                                                                                    |
| [`diffText`](./src/diff-text/diff-text.ts)                              | Compares two texts and returns the parts in order.                                                                                          |
| [`formatUnifiedDiff`](./src/format-unified-diff/format-unified-diff.ts) | Writes the unified diff of `first` and `second`, the format of `git diff` and `diff -u`.                                                    |
| [`getDiffRows`](./src/get-diff-rows/get-diff-rows.ts)                   | Compares two texts by line and returns the rows of a side by side or inline diff view, with the changed words of each replaced line marked. |
| [`parseUnifiedDiff`](./src/parse-unified-diff/parse-unified-diff.ts)    | Reads the files of a unified diff, including `git diff` output.                                                                             |
| [`revertUnifiedDiff`](./src/revert-unified-diff/revert-unified-diff.ts) | Takes the hunks of one file back out of `text`, which gives the text as it was before the patch.                                            |
