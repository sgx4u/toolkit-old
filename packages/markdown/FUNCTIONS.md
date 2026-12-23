# Function reference

Every function `@sgx4u/markdown-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                            | What it does                                                                                                 |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [`closePartialMarkdown`](./src/close-partial-markdown/close-partial-markdown.ts)    | Closes the Markdown that a text cut off in the middle leaves open, so a reply can be shown while it streams. |
| [`escapeMarkdown`](./src/escape-markdown/escape-markdown.ts)                        | Escapes ASCII punctuation so CommonMark renders the text literally.                                          |
| [`extractCodeBlocks`](./src/extract-code-blocks/extract-code-blocks.ts)             | Returns the fenced code blocks of Markdown text or a model reply.                                            |
| [`extractHeadings`](./src/extract-headings/extract-headings.ts)                     | Returns the headings of a Markdown document, for a table of contents.                                        |
| [`extractMarkdownLinks`](./src/extract-markdown-links/extract-markdown-links.ts)    | Returns the links and images of a Markdown document, in document order.                                      |
| [`extractMarkdownTables`](./src/extract-markdown-tables/extract-markdown-tables.ts) | Returns the tables of a Markdown document, in document order.                                                |
| [`formatCodeBlock`](./src/format-code-block/format-code-block.ts)                   | Writes code as a fenced Markdown code block.                                                                 |
| [`formatMarkdownTable`](./src/format-markdown-table/format-markdown-table.ts)       | Writes rows as a GitHub-flavoured Markdown table.                                                            |
| [`htmlToMarkdown`](./src/html-to-markdown/html-to-markdown.ts)                      | Converts HTML to Markdown.                                                                                   |
| [`replaceMarkdownLinks`](./src/replace-markdown-links/replace-markdown-links.ts)    | Changes the addresses of the links and images of a Markdown document.                                        |
| [`splitFrontMatter`](./src/split-front-matter/split-front-matter.ts)                | Separates the front matter at the top of a Markdown file from the rest.                                      |
| [`splitMarkdownSections`](./src/split-markdown-sections/split-markdown-sections.ts) | Cuts a Markdown document into one section for each heading.                                                  |
| [`stripMarkdown`](./src/strip-markdown/strip-markdown.ts)                           | Returns the plain text of a Markdown document, for a preview or a search index.                              |
