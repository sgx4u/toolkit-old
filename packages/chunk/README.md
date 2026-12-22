<div align="center">
<h1 align="center">⚙️ @sgx4u/chunk-toolkit ⚙️</h1>

<h3 align="center">Splits text, Markdown, code, HTML, JSON, tables, transcripts, chats and embedded segments into chunks, joins retrieved chunks, groups items into batches, picks diverse passages, and cuts a text, a Markdown document, a chat history or a JSON value down to one.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/chunk-toolkit` is 19 functions for fitting text into the token limit of a language model: split plain text, Markdown, source code, HTML, JSON, a table, a subtitle transcript or a chat history into chunks for search and retrieval, split embedded sentences or paragraphs where neighbouring embeddings diverge, join retrieved chunks of one document, group items into batches that fit a token limit, cut a plain text, a Markdown document, a chat history or a JSON value down to a limit, pick ranked passages that fit a budget, pick passages that match a query and differ from each other, estimate a token count, and count the exact tokens of OpenAI's `o200k_base` encoding. You pass the tokenizer of your model, use the built-in estimate, or pass `countTokens`. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/chunk-toolkit       # pnpm
npm install @sgx4u/chunk-toolkit    # npm
yarn add @sgx4u/chunk-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    batchByTokens,
    chunkCode,
    chunkHtml,
    chunkJson,
    chunkMarkdown,
    chunkBySimilarity,
    chunkMessages,
    chunkTable,
    chunkText,
    chunkTranscript,
    countTokens,
    estimateTokenCount,
    mergeChunks,
    selectDiverseChunks,
    selectWithinTokenBudget,
    truncateJsonToTokens,
    truncateMarkdownToTokens,
    truncateMessagesToTokens,
    truncateTextToTokens,
} from "@sgx4u/chunk-toolkit";

estimateTokenCount("hello");
// 2

countTokens("hello");
// 1

const countWords = (text: string) => text.trim().split(/\s+/).length;

chunkText({
    text: "One two three. Four five six.",
    maxTokens: 4,
    overlapTokens: 0,
    countTokens: countWords,
});
// [
//     { text: "One two three.", start: 0, end: 14, tokenCount: 3 },
//     { text: "Four five six.", start: 15, end: 29, tokenCount: 3 },
// ]

chunkMarkdown({
    markdown: "# Guide\n\nOne two.\n\n## Setup\n\nThree four.",
    maxTokens: 4,
    overlapTokens: 0,
    countTokens: countWords,
}).map((chunk) => chunk.headingPath);
// [["Guide"], ["Guide", "Setup"]]

truncateMarkdownToTokens({
    markdown: "# A\n\nOne two.\n\nThree four.",
    maxTokens: 5,
    countTokens: countWords,
    marker: () => "[cut]",
}).markdown;
// "# A\n\nOne two.\n\n[cut]"

truncateTextToTokens({
    text: "# Not a heading\n\nOne two three.\n\nFour five six. Seven eight.",
    maxTokens: 8,
    countTokens: countWords,
    marker: () => "[cut]",
}).text;
// "# Not a heading\n\nOne two three.\n\n[cut]"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated.** No function changes an input.
- **The types are the contract.** A function takes what its types say and returns the plain result. It does not check a typed argument at run time.
- **A size it cannot use throws.** `maxTokens` must be a positive integer and `overlapTokens` a non-negative integer below it. Anything else throws `RangeError` with the message `<functionName>: <argument> must be <requirement>, received <value>`, for example `chunkText: maxTokens must be a positive integer, received 0`. So does a `maxTokens` too small to hold one character, the marker of `truncateMarkdownToTokens` or `truncateTextToTokens`, one tag of `chunkHtml` with the open elements around it, one value of `chunkJson` with its path, the header of `chunkTable` with one character of a row, the system messages or the last message of `truncateMessagesToTokens`, a message of `chunkMessages` with the messages kept with it, an item of `batchByTokens` whose own count is above `maxTokens`, a segment of `chunkBySimilarity` whose own count is above `maxTokens`, or the smallest form of `truncateJsonToTokens`. `maxItems` of `batchByTokens`, when passed, must be a positive integer. `threshold` of `chunkBySimilarity` is from -1 to 1, `percentile` is from 0 to 100, `limit` of `selectDiverseChunks` is a non-negative integer, `relevanceWeight` is from 0 to 1, and embeddings of one call have the same length.
- **Argument shape.** `estimateTokenCount` and `countTokens` take the bare text. `chunkText`, `chunkMarkdown`, `chunkCode` and `chunkHtml` take the bare text or one flat object with options. `batchByTokens`, `chunkBySimilarity`, `chunkJson`, `chunkMessages`, `chunkTable`, `chunkTranscript`, `mergeChunks`, `selectDiverseChunks`, `selectWithinTokenBudget`, `truncateJsonToTokens`, `truncateMarkdownToTokens`, `truncateMessagesToTokens` and `truncateTextToTokens` take one flat object, because `maxTokens` is required or the value could not be told apart from the arguments.
- **Tokens.** The `countTokens` option is any function from a text to a number; pass your model's tokenizer for exact sizes. The default is `estimateTokenCount`: a quarter token for each ASCII character and one for every other character, rounded up, which is on the high side for English and for code. The exported `countTokens` function counts OpenAI's `o200k_base` encoding exactly. A longer text must count at least as many tokens as a text it starts or ends with. A real tokenizer can count one fewer inside a word or a run of punctuation (`"interna"` is two tokens and `"international"` is one): the limit still holds, and a cut can fall a few characters earlier than it had to.
- **Defaults.** `maxTokens` is 800 and `overlapTokens` is 15% of `maxTokens`, rounded down, so 120 at 800. `locale` is `"en"`; it is the language `Intl.Segmenter` uses to find sentences, words and characters, and a tag the engine does not accept throws the engine's own `RangeError` when a text has to be cut into sentences, words or characters.
- **Where a chunk ends.** At the largest natural boundary that fits: a blank line, a line break, the end of a sentence, a word, then a single character. `chunkMarkdown` also prefers to start a chunk at a heading, and keeps a heading with the start of the text after it. `chunkCode` prefers a blank line before an unindented line, then a line that returns to the smallest indentation. `chunkHtml` prefers a cut between block elements. `chunkJson` prefers a cut between object keys or array items.
- **Overlap.** A chunk starts by repeating the end of the chunk before it: at most `overlapTokens` tokens, from the start of a sentence or a larger piece, and less when the chunk would not fit. Nothing is repeated into or out of the parts of a code fence or a table that `chunkMarkdown` had to split. In HTML, the repeated text and the chunk are always in the same element. `chunkTable` and `chunkTranscript` repeat whole rows or whole cues. `chunkJson` has no overlap. Pass `overlapTokens: 0` for chunks that share nothing.
- **Offsets.** `start` and `end` are offsets into the input, as `String#slice` counts them, and `text` is `input.slice(start, end)`. The exceptions are a code fence or a table too big for one chunk, an HTML chunk written with reopened elements, and every `chunkJson` chunk: `text` is rewritten, so it can be longer than the slice. `chunkJson` offsets are into `JSON.stringify(value)`. `chunkTable` uses `start` and `end` as data-row indexes. `chunkTranscript` uses them as start and end times in milliseconds. `chunkMessages` uses them as indexes of messages. `chunkBySimilarity` uses them as indexes of segments. `mergeChunks` joins chunks whose offsets are into one document.
- **Markdown blocks.** `chunkMarkdown` and `truncateMarkdownToTokens` tell four kinds of top-level block apart: a heading, a fenced code block, a table, and text up to the next blank line. A fence or a table inside a list item or a quote is part of that item's text.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/FUNCTIONS.md) lists all 19 in one table; `pnpm functions` writes it and these lines.

<h3 id="chunks">Chunks</h3>

Split a text into pieces that each fit a token limit, or split embedded segments where neighbouring embeddings diverge.

- [`chunkBySimilarity`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-by-similarity/chunk-by-similarity.ts) — Splits embedded sentences or paragraphs into chunks of similar neighbours.
- [`chunkText`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-text/chunk-text.ts) — Splits a text into chunks of at most `maxTokens` tokens, in order.
- [`chunkMarkdown`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-markdown/chunk-markdown.ts) — Splits a Markdown document into chunks of at most `maxTokens` tokens, in order, cutting between blocks where it can.
- [`chunkCode`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-code/chunk-code.ts) — Splits source code into chunks of at most `maxTokens` tokens, in order.
- [`chunkHtml`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-html/chunk-html.ts) — Splits HTML into chunks of at most `maxTokens` tokens, in order.
- [`chunkJson`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-json/chunk-json.ts) — Splits a JSON value into chunks of at most `maxTokens` tokens, in order.
- [`chunkMessages`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-messages/chunk-messages.ts) — Splits a chat history into consecutive chunks of at most `maxTokens` tokens, cut between messages.
- [`chunkTable`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-table/chunk-table.ts) — Splits tabular data into chunks of at most `maxTokens` tokens, each with the header.
- [`chunkTranscript`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/chunk-transcript/chunk-transcript.ts) — Splits SRT or WebVTT subtitle text into chunks of at most `maxTokens` tokens, on cue boundaries.
- [`mergeChunks`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/merge-chunks/merge-chunks.ts) — Joins chunks of one document that overlap or touch, so a prompt repeats nothing.

<h3 id="truncation">Truncation</h3>

Keep a text or the start of a document within a token limit, fit a chat history, shorten JSON, pick ranked items that fit a budget, pick diverse items for a query, or group items into batches.

- [`batchByTokens`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/batch-by-tokens/batch-by-tokens.ts) — Groups items into batches that each fit a token limit, and an optional item-count limit, in order.
- [`truncateMarkdownToTokens`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/truncate-markdown-to-tokens/truncate-markdown-to-tokens.ts) — Shortens a Markdown document to a token limit by keeping its start and adding a note.
- [`truncateTextToTokens`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/truncate-text-to-tokens/truncate-text-to-tokens.ts) — Shortens a text to a token limit by keeping its start, its end, or both, and adding a note.
- [`truncateMessagesToTokens`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/truncate-messages-to-tokens/truncate-messages-to-tokens.ts) — Fits a chat history to a token limit by keeping the leading system messages and the newest messages that fit.
- [`truncateJsonToTokens`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/truncate-json-to-tokens/truncate-json-to-tokens.ts) — Shortens a JSON value to a token limit and returns valid JSON text.
- [`selectDiverseChunks`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/select-diverse-chunks/select-diverse-chunks.ts) — Picks up to `limit` items by maximal marginal relevance.
- [`selectWithinTokenBudget`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/select-within-token-budget/select-within-token-budget.ts) — Picks ranked items that fit in a token budget, best first.

<h3 id="tokens">Tokens</h3>

Count tokens with the built-in estimate, or with OpenAI's `o200k_base` encoding.

- [`estimateTokenCount`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/estimate-token-count/estimate-token-count.ts) — Estimates how many tokens a language model would count for `text`, without a tokenizer.
- [`countTokens`](https://github.com/sgx4u/toolkit/blob/release/chunk-toolkit/v1/packages/chunk/src/count-tokens/count-tokens.ts) — Counts the tokens of `text` in OpenAI's `o200k_base` encoding.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins. The package uses `Intl.Segmenter`, which every supported runtime has.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
