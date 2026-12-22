---
"@sgx4u/chunk-toolkit": patch
---

Fixed: `chunkText`, `chunkMarkdown` and `chunkHtml` split a text of more than about 100,000 lines in place of a stack overflow.

Fixed: `truncateTextToTokens` and `truncateMarkdownToTokens` count far less often, so a limit of 100,000 tokens takes well under a second.

Fixed: `chunkMarkdown` and `truncateMarkdownToTokens` read a line that starts with inline code in three backticks as text, not as an open code fence.

Fixed: `truncateJsonToTokens` leaves an array whole when the note about its left-out items would be longer than the items.

Fixed: `chunkTable` moves a word that does not fit in the rest of a row to the next row instead of cutting it.
