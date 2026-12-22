---
"@sgx4u/chunk-toolkit": patch
---

Fixed: `chunkText` and `chunkMarkdown` split a text of more than about 100,000 lines in place of a stack overflow.

Fixed: `truncateTextToTokens` and `truncateMarkdownToTokens` count far less often, so with the default estimate a limit of 100,000 tokens takes well under a second.

Fixed: `chunkMarkdown` and `truncateMarkdownToTokens` read a line that starts with inline code in three backticks as text, not as an open code fence.

Fixed: `chunkMarkdown` and `truncateMarkdownToTokens` read a line of dashes under a list item or a quote as a rule, not as the underline of a heading.

Fixed: `chunkText`, `chunkMarkdown`, `truncateTextToTokens` and `truncateMarkdownToTokens` read a lone `\r` as a line break, so `chunkMarkdown` keeps all the text of a document that uses it.

Fixed: `chunkMarkdown` splits a document of many thousands of blocks in a fraction of the time.

Fixed: `truncateMarkdownToTokens` no longer ends a sentence at a wrapped line, so it does not cut a paragraph in the middle of a sentence.

Fixed: the default marker of `truncateMarkdownToTokens` says `1 block` when one block is left out.
