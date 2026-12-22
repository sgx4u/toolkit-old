# Function reference

Every function `@sgx4u/token-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                   | What it does                                                                            |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [`countTokens`](./src/count-tokens/count-tokens.ts)                        | Counts the tokens of `text` in OpenAI's `o200k_base` encoding.                          |
| [`estimateTokenCount`](./src/estimate-token-count/estimate-token-count.ts) | Estimates how many tokens a language model would count for `text`, without a tokenizer. |
