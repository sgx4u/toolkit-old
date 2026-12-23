# Function reference

Every function `@sgx4u/html-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                         | What it does                                                                                        |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [`escapeHtml`](./src/escape-html/escape-html.ts)                                 | Escapes the five ASCII characters that start HTML markup.                                           |
| [`escapeHtmlEntities`](./src/escape-html-entities/escape-html-entities.ts)       | Escapes characters that HTML or XML would treat as markup.                                          |
| [`extractHtmlMetadata`](./src/extract-html-metadata/extract-html-metadata.ts)    | Reads the title, description, picture and other page details of HTML, as a link preview needs them. |
| [`findHtmlElements`](./src/find-html-elements/find-html-elements.ts)             | Finds the elements of a parsed tree that a CSS selector matches.                                    |
| [`linkifyText`](./src/linkify-text/linkify-text.ts)                              | Turns plain text into safe HTML with its web and email addresses as links.                          |
| [`parseHtml`](./src/parse-html/parse-html.ts)                                    | Parses HTML into a tree of elements, text and comments.                                             |
| [`sanitizeHtml`](./src/sanitize-html/sanitize-html.ts)                           | Removes everything but an allowlist from untrusted HTML.                                            |
| [`stringifyHtml`](./src/stringify-html/stringify-html.ts)                        | Writes a parsed tree back as HTML.                                                                  |
| [`stripHtml`](./src/strip-html/strip-html.ts)                                    | Returns the readable text of HTML.                                                                  |
| [`truncateHtml`](./src/truncate-html/truncate-html.ts)                           | Shortens the visible text of HTML and keeps its formatting.                                         |
| [`unescapeHtml`](./src/unescape-html/unescape-html.ts)                           | Reverses `escapeHtml` and decodes numeric character references.                                     |
| [`unescapeHtmlEntities`](./src/unescape-html-entities/unescape-html-entities.ts) | Decodes HTML character references in the text.                                                      |
