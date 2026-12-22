# Function reference

Every function `@sgx4u/html-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                         | What it does                                                          |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [`escapeHtml`](./src/escape-html/escape-html.ts)                                 | Escapes the five ASCII characters that start HTML markup.             |
| [`escapeHtmlEntities`](./src/escape-html-entities/escape-html-entities.ts)       | Escapes characters that HTML or XML would treat as markup.            |
| [`parseHtml`](./src/parse-html/parse-html.ts)                                    | Parses HTML into a tree of elements, text and comments.               |
| [`sanitizeHtml`](./src/sanitize-html/sanitize-html.ts)                           | Removes everything but an allowlist from untrusted HTML.              |
| [`stripHtml`](./src/strip-html/strip-html.ts)                                    | Returns the readable text of HTML.                                    |
| [`unescapeHtml`](./src/unescape-html/unescape-html.ts)                           | Reverses {@link escapeHtml} and decodes numeric character references. |
| [`unescapeHtmlEntities`](./src/unescape-html-entities/unescape-html-entities.ts) | Decodes HTML character references in the text.                        |
