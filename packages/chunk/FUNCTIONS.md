# Function reference

Every function `@sgx4u/chunk-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                       | What it does                                                                                                         |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [`batchByTokens`](./src/batch-by-tokens/batch-by-tokens.ts)                                    | Groups items into batches that each fit a token limit, and an optional item-count limit, in order.                   |
| [`chunkBySimilarity`](./src/chunk-by-similarity/chunk-by-similarity.ts)                        | Splits embedded sentences or paragraphs into chunks of similar neighbours.                                           |
| [`chunkCode`](./src/chunk-code/chunk-code.ts)                                                  | Splits source code into chunks of at most `maxTokens` tokens, in order.                                              |
| [`chunkHtml`](./src/chunk-html/chunk-html.ts)                                                  | Splits HTML into chunks of at most `maxTokens` tokens, in order.                                                     |
| [`chunkJson`](./src/chunk-json/chunk-json.ts)                                                  | Splits a JSON value into chunks of at most `maxTokens` tokens, in order.                                             |
| [`chunkMarkdown`](./src/chunk-markdown/chunk-markdown.ts)                                      | Splits a Markdown document into chunks of at most `maxTokens` tokens, in order, cutting between blocks where it can. |
| [`chunkMessages`](./src/chunk-messages/chunk-messages.ts)                                      | Splits a chat history into consecutive chunks of at most `maxTokens` tokens, cut between messages.                   |
| [`chunkTable`](./src/chunk-table/chunk-table.ts)                                               | Splits tabular data into chunks of at most `maxTokens` tokens, each with the header.                                 |
| [`chunkText`](./src/chunk-text/chunk-text.ts)                                                  | Splits a text into chunks of at most `maxTokens` tokens, in order.                                                   |
| [`chunkTranscript`](./src/chunk-transcript/chunk-transcript.ts)                                | Splits SRT or WebVTT subtitle text into chunks of at most `maxTokens` tokens, on cue boundaries.                     |
| [`countTokens`](./src/count-tokens/count-tokens.ts)                                            | Counts the tokens of `text` in OpenAI's `o200k_base` encoding.                                                       |
| [`estimateTokenCount`](./src/estimate-token-count/estimate-token-count.ts)                     | Estimates how many tokens a language model would count for `text`, without a tokenizer.                              |
| [`mergeChunks`](./src/merge-chunks/merge-chunks.ts)                                            | Joins chunks of one document that overlap or touch, so a prompt repeats nothing.                                     |
| [`selectDiverseChunks`](./src/select-diverse-chunks/select-diverse-chunks.ts)                  | Picks up to `limit` items by maximal marginal relevance.                                                             |
| [`selectWithinTokenBudget`](./src/select-within-token-budget/select-within-token-budget.ts)    | Picks ranked items that fit in a token budget, best first.                                                           |
| [`truncateJsonToTokens`](./src/truncate-json-to-tokens/truncate-json-to-tokens.ts)             | Shortens a JSON value to a token limit and returns valid JSON text.                                                  |
| [`truncateMarkdownToTokens`](./src/truncate-markdown-to-tokens/truncate-markdown-to-tokens.ts) | Shortens a Markdown document to a token limit by keeping its start and adding a note.                                |
| [`truncateMessagesToTokens`](./src/truncate-messages-to-tokens/truncate-messages-to-tokens.ts) | Fits a chat history to a token limit by keeping the leading system messages and the newest messages that fit.        |
| [`truncateTextToTokens`](./src/truncate-text-to-tokens/truncate-text-to-tokens.ts)             | Shortens a text to a token limit by keeping its start, its end, or both, and adding a note.                          |
