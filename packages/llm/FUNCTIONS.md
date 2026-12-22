# Function reference

Every function `@sgx4u/llm-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                        | What it does                                                                  |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [`getGeminiRetryDelay`](./src/get-gemini-retry-delay/get-gemini-retry-delay.ts) | Reads how long a Gemini error body asks to wait, in milliseconds.             |
| [`toTool`](./src/to-tool/to-tool.ts)                                            | Builds the tool definition a provider takes around a converted schema.        |
| [`toToolSchema`](./src/to-tool-schema/to-tool-schema.ts)                        | Converts a JSON Schema into one the provider accepts, and lists what changed. |
