# Function reference

Every function `@sgx4u/json-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                           | What it does                                                                             |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`applyJsonMergePatch`](./src/apply-json-merge-patch/apply-json-merge-patch.ts)    | Applies an RFC 7396 JSON Merge Patch and returns the edited document.                    |
| [`applyJsonPatch`](./src/apply-json-patch/apply-json-patch.ts)                     | Applies an RFC 6902 JSON Patch and returns the edited document.                          |
| [`canonicalizeJson`](./src/canonicalize-json/canonicalize-json.ts)                 | Writes a value as canonical JSON (RFC 8785): sorted keys and no white space.             |
| [`createJsonMergePatch`](./src/create-json-merge-patch/create-json-merge-patch.ts) | Returns an RFC 7396 JSON Merge Patch that turns `before` into `after`.                   |
| [`createJsonPatch`](./src/create-json-patch/create-json-patch.ts)                  | Returns an RFC 6902 JSON Patch that turns `before` into `after`.                         |
| [`createJsonStream`](./src/create-json-stream/create-json-stream.ts)               | Returns a reader for a JSON object or array that a model streams.                        |
| [`extractJson`](./src/extract-json/extract-json.ts)                                | Returns the first JSON object or array in model text.                                    |
| [`formatJsonPointer`](./src/format-json-pointer/format-json-pointer.ts)            | Joins keys and indexes into an RFC 6901 JSON Pointer.                                    |
| [`getJsonPointerValue`](./src/get-json-pointer-value/get-json-pointer-value.ts)    | Returns the value a JSON Pointer names in a document.                                    |
| [`hashJson`](./src/hash-json/hash-json.ts)                                         | Hashes the canonical JSON of a value, for a cache key or a change check.                 |
| [`isJsonValue`](./src/is-json-value/is-json-value.ts)                              | Reports whether a value is JSON data, so writing and parsing it keeps it.                |
| [`isValidJsonPatch`](./src/is-valid-json-patch/is-valid-json-patch.ts)             | Reports whether a value is a well-formed RFC 6902 JSON Patch, such as one a model wrote. |
| [`parseJson`](./src/parse-json/parse-json.ts)                                      | Parses JSON text, and returns `undefined` instead of throwing.                           |
| [`parseJsonPointer`](./src/parse-json-pointer/parse-json-pointer.ts)               | Splits an RFC 6901 JSON Pointer into its keys and indexes, as strings.                   |
| [`parseLlmJson`](./src/parse-llm-json/parse-llm-json.ts)                           | Takes the JSON out of a model reply, repairs it, parses it and checks it.                |
| [`parseNdjsonStream`](./src/parse-ndjson-stream/parse-ndjson-stream.ts)            | Yields the value of each line of a stream of JSON Lines.                                 |
| [`parsePartialJson`](./src/parse-partial-json/parse-partial-json.ts)               | Parses JSON that may be cut off at any point.                                            |
| [`repairJson`](./src/repair-json/repair-json.ts)                                   | Returns strict, compact JSON text for what a model wrote.                                |
| [`stringifyJson`](./src/stringify-json/stringify-json.ts)                          | Writes a value as JSON text, and returns `undefined` instead of throwing.                |
