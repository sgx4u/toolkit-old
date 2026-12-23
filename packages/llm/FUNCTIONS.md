# Function reference

Every function `@sgx4u/llm-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                         | What it does                                                                                                                                |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [`collectLlmStream`](./src/collect-llm-stream/collect-llm-stream.ts)             | Reads a whole streamed reply of OpenAI, Anthropic or Gemini into the same shape as a reply that is not streamed.                            |
| [`getGeminiRetryDelay`](./src/get-gemini-retry-delay/get-gemini-retry-delay.ts)  | Reads how long a Gemini error asks to wait, in milliseconds.                                                                                |
| [`parseLlmError`](./src/parse-llm-error/parse-llm-error.ts)                      | Reads the error of OpenAI, Anthropic or Gemini as one shape that says what to do about it.                                                  |
| [`readLlmResponse`](./src/read-llm-response/read-llm-response.ts)                | Reads the text, reasoning, tool calls, finish reason and token usage out of a reply of OpenAI, Anthropic or Gemini.                         |
| [`readLlmStream`](./src/read-llm-stream/read-llm-stream.ts)                      | Reads the streamed reply of OpenAI, Anthropic or Gemini one part at a time: text, reasoning, tool calls, token usage and the finish reason. |
| [`restoreToolArguments`](./src/restore-tool-arguments/restore-tool-arguments.ts) | Removes the nulls that a strict OpenAI tool schema made the model send, so the arguments match the original schema.                         |
| [`toTool`](./src/to-tool/to-tool.ts)                                             | Builds the tool definition a provider takes around a converted schema.                                                                      |
| [`toToolSchema`](./src/to-tool-schema/to-tool-schema.ts)                         | Converts a JSON Schema into one the provider accepts, and lists what changed.                                                               |
