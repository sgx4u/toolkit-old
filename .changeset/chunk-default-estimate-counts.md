---
"@sgx4u/chunk-toolkit": patch
---

Fixed: without a `countTokens` option, digits, the space before a number, symbols and capitals inside a word count more, so chunks of JSON, tables, numbers, IDs and code stay closer to the model's limit. The same text can give more and smaller chunks and a higher `tokenCount`, and a very small `maxTokens` that fitted before can throw a `RangeError`. To keep your own sizes, pass `countTokens`.
