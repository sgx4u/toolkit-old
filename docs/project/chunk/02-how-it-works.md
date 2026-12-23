<div align="center">
<h1 align="center">⚙️ How @sgx4u/chunk-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with an example of each.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed](#immutable)
- [The types are the contract](#types)
- [A size it cannot use throws](#range-errors)
- [How you pass arguments](#arguments)
- [Counting tokens](#tokens)
- [Splitting text](#text)
- [Overlap](#overlap)
- [Splitting Markdown](#markdown)
- [Splitting code](#code)
- [Splitting HTML](#html)
- [Splitting JSON](#json)
- [Splitting a table](#table)
- [Splitting a transcript](#transcript)
- [Splitting pages and other segments](#segments)
- [Splitting a chat history](#chunk-messages)
- [Splitting by similarity](#similarity)
- [Joining chunks](#merge)
- [Cutting a document down](#truncation)
- [Cutting a text down](#text-truncation)
- [Fitting a chat history](#messages)
- [Shortening JSON](#json-truncation)
- [Picking passages](#budget)
- [Picking diverse passages](#diverse)
- [Grouping items into batches](#batches)
- [What you can import](#import)

<br />

<h2 id="immutable">🧊 Your input is never changed</h2>

No function changes a text or an object you pass in.

<br />

<h2 id="types">📐 The types are the contract</h2>

A function takes what its types say and returns the plain result. TypeScript tells you about a wrong call; the function does not check at run time. That includes the functions you pass: `countTokens` must return a number of at least 0, and a longer text must count at least as many tokens as a text it starts or ends with. A real tokenizer can count one fewer inside a word or a run of punctuation (`"interna"` is two tokens and `"international"` is one): the limit still holds, and a cut can fall a few characters earlier than it had to.

<br />

<h2 id="range-errors">🚫 A size it cannot use throws</h2>

`maxTokens` must be a positive integer, and `overlapTokens` a non-negative integer below it. Anything else throws `RangeError`:

```ts
import { chunkText } from "@sgx4u/chunk-toolkit";

chunkText({ text: "One two.", maxTokens: 0 });
// RangeError: chunkText: maxTokens must be a positive integer, received 0
```

The same error tells you when `maxTokens` is too small to hold a single character, the marker of a truncated text or document, the header or one row of a table, the system messages or the last message of a chat history, a message of `chunkMessages` with the messages kept with it, an item of `batchByTokens` whose own count is above `maxTokens`, a segment of `chunkBySimilarity` whose own count is above `maxTokens`, or the smallest form of a JSON value. `maxItems` of `batchByTokens`, when passed, must be a positive integer. `threshold` of `chunkBySimilarity` is from -1 to 1, `percentile` is from 0 to 100, `limit` of `selectDiverseChunks` is a non-negative integer, `relevanceWeight` is from 0 to 1, and embeddings of one call have the same length. A `locale` the engine does not accept throws the engine's own `RangeError` when a text has to be cut into sentences, words or characters; a text that fits whole is not cut.

<br />

<h2 id="arguments">🧾 How you pass arguments</h2>

- `chunkText`, `chunkMarkdown`, `chunkCode` and `chunkHtml` take the bare text, or one flat object when you set an option: `chunkText(text)` and `chunkText({ text, maxTokens: 400 })`.
- `batchByTokens`, `chunkBySimilarity`, `chunkJson`, `chunkMessages`, `chunkSegments`, `chunkTable`, `chunkTranscript`, `mergeChunks`, `selectDiverseChunks`, `selectWithinTokenBudget`, `truncateJsonToTokens`, `truncateMarkdownToTokens`, `truncateMessagesToTokens` and `truncateTextToTokens` take one flat object. `chunkJson` always takes `{ value }`, because a JSON object could not be told apart from the arguments.

<br />

<h2 id="tokens">🔢 Counting tokens</h2>

Pass your model's tokenizer as the `countTokens` option for exact sizes. Without it the package uses `estimateTokenCount` of [`@sgx4u/token-toolkit`](../token/README.md): a quick count from the kinds of characters in the text. It is usually on the high side for English, for code and for data such as JSON and CSV, but it is an estimate, so keep a margin below a hard limit. The `countTokens` function of that package counts OpenAI's `o200k_base` encoding exactly, and you can pass it as that option:

```ts
import { countTokens, estimateTokenCount } from "@sgx4u/token-toolkit";

estimateTokenCount("hello"); // 2
estimateTokenCount(""); // 0
countTokens("hello"); // 1
```

`maxTokens` defaults to 800, and `overlapTokens` to 15% of `maxTokens`, rounded down, which is 120 at 800.

<br />

<h2 id="text">📄 Splitting text</h2>

`chunkText` returns the chunks in order. A text that fits is one chunk, and an empty text gives `[]`. A chunk ends at the largest natural boundary that fits: a blank line, a line break, the end of a sentence, a word, then a single character. Sentences, words and characters are found for the `locale` you pass, `"en"` by default.

```ts
import { chunkText } from "@sgx4u/chunk-toolkit";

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
```

`start` and `end` are offsets into your text, and `text` is `input.slice(start, end)`. A chunk has no blank line at its start and no whitespace at its end.

<br />

<h2 id="overlap">🔁 Overlap</h2>

With `overlapTokens` above 0, a chunk starts by repeating the end of the chunk before it, so a passage cut in two is still found whole in one of them. The repeated part is at most `overlapTokens` tokens and starts at the start of a sentence, a line or a paragraph. It is shorter when the chunk would not fit otherwise, and a long run of words without a sentence end repeats nothing. Nothing is repeated into or out of the parts of a code fence or a table that `chunkMarkdown` had to split. In HTML, the repeated text and the chunk are always in the same element. `chunkTable` repeats whole rows, and `chunkTranscript` repeats whole cues. Pass `overlapTokens: 0` for chunks that share nothing.

<br />

<h2 id="markdown">📝 Splitting Markdown</h2>

`chunkMarkdown` takes the same options and tells four kinds of top-level block apart: a heading (`#`, or a line underlined with `=` or `-`), a fenced code block, a table, and text up to the next blank line.

- A chunk prefers to start at a heading, and a higher-level heading is a better place than a lower-level one.
- A heading stays with the block after it. Text under a heading is cut so its start fits beside the heading; a code fence or a table that fits is not cut, so a heading can stand alone before one.
- A code fence or a table that fits is never cut.
- Every chunk has a `headingPath`: the titles of the headings it starts under, outermost first.

```ts
import { chunkMarkdown } from "@sgx4u/chunk-toolkit";

chunkMarkdown({
    markdown: "# Guide\n\nOne two.\n\n## Setup\n\nThree four.",
    maxTokens: 4,
    overlapTokens: 0,
    countTokens: countWords,
});
// [
//     { text: "# Guide\n\nOne two.", start: 0, end: 17, tokenCount: 4, headingPath: ["Guide"] },
//     { text: "## Setup\n\nThree four.", start: 19, end: 40, tokenCount: 4, headingPath: ["Guide", "Setup"] },
// ]
```

A code fence or a table too big for one chunk becomes chunks of its own. Each part of a fence is written as a complete fence, and each part of a table starts with the header rows, so every chunk can be read alone. For these chunks `text` is longer than `input.slice(start, end)`; `start` and `end` mark the lines or rows the chunk holds. The headings right before such a block are a chunk of their own.

A code fence or a table inside a quote, or indented four spaces or more (as in a nested list item), is not treated as a block: it is part of the text around it. One indented up to three spaces is a block of its own, also under a list item.

<br />

<h2 id="code">💻 Splitting code</h2>

`chunkCode` splits source without a parser. It cuts first at a blank line before a line with no indentation, then at a line that returns to the smallest indentation of the piece, then at a blank line, a line break, and then as `chunkText` cuts text. A closing line such as `}` stays with the block above it. Indentation is kept.

<br />

<h2 id="html">🌐 Splitting HTML</h2>

`chunkHtml` cuts between block elements first, then between inline elements, then as `chunkText` cuts text, and never inside a tag or an entity. A chunk from inside an element that did not fit is written with the open elements around it opened and closed again, and that markup counts toward the limit. A comment that does not fit becomes several comments. The content of `script` and `style` is text.

One character or one tag that does not fit with the open elements around it throws `RangeError`. The usual cause is an image with its data in `src`, so remove those before you split a page.

<br />

<h2 id="json">🧾 Splitting JSON</h2>

`chunkJson` takes a JSON value and returns chunks that are valid JSON. Each chunk keeps the path from the root as nested objects. An object is split between keys. An array is split between items, and the original index is not written. A string is split only when it does not fit with its path; joining those pieces restores the string. There is no overlap.

<br />

<h2 id="table">📋 Splitting a table</h2>

`chunkTable` takes rows, or delimited text whose quoted fields may hold the delimiter and line breaks. Every chunk repeats the header. Write the chunk as a Markdown table or as CSV with `format`. `start` and `end` are indexes of data rows. A row too long for one chunk is written as several rows with the same columns, each holding the part that fits. A header that leaves no room for one character of a row throws `RangeError`.

<br />

<h2 id="transcript">🎬 Splitting a transcript</h2>

`chunkTranscript` reads SRT or WebVTT and cuts on cue boundaries. Each chunk has `start` and `end` in milliseconds, the cue text with tags removed, and speakers from WebVTT `<v>` tags. Overlap repeats whole cues. A cue that does not fit alone is split as `chunkText` splits text, and a chunk that holds a part of a cue has that cue's times.

<br />

<h2 id="segments">📄 Splitting pages and other segments</h2>

`chunkSegments` takes texts you already have as a list, such as the pages of a PDF or the turns of a meeting. Short ones share a chunk and a long one is cut. Each chunk has the index range of its segments, so an answer can name its page.

```ts
import { chunkSegments } from "@sgx4u/chunk-toolkit";

const pages = [
    { page: 7, text: "One two." },
    { page: 8, text: "Three four." },
];
const [chunk] = chunkSegments({ segments: pages });
pages.slice(chunk?.start, chunk?.end).map(({ page }) => page);
// [7, 8]
```

<br />

<h2 id="chunk-messages">💬 Splitting a chat history</h2>

`chunkMessages` cuts a long chat into consecutive chunks of at most `maxTokens`, between messages. A tool result stays with the call it answers, whether it is a `tool` or `function` message, a `tool_result` block, a `functionResponse` part or a `function_call_output` item. A `reasoning` item stays with the item after it. A message counts as its string `content` with its `tool_calls` and `function_call`, and any other message or item as its whole JSON. `overlapMessages` repeats that many messages at the start of the next chunk, fewer when they would not fit. A message, or a call with its results, that does not fit alone throws `RangeError`. Each chunk has the messages, their start and end index, and `tokenCount`.

<br />

<h2 id="similarity">🧭 Splitting by similarity</h2>

`chunkBySimilarity` takes sentences or paragraphs you have already split and embedded. It needs no model of its own. It compares each pair of neighbours by cosine similarity and starts a new chunk at a breakpoint. Pass `threshold` to cut where similarity is below that value, or leave it out to cut where the distance is above the `percentile` of every neighbour distance, 95 by default. Pass `maxTokens` to also cut a chunk that would pass the limit, as late as possible. A segment that does not fit alone throws `RangeError`. Each chunk has the joined text, the segments, their start and end index, and `tokenCount` when tokens are counted.

<br />

<h2 id="merge">🧩 Joining chunks</h2>

After retrieval, `mergeChunks` joins chunks of one document that overlap or touch, so a prompt repeats nothing. Chunks may come in any order. Pass the document as `text` to also join chunks with only whitespace between them, and to keep that whitespace. Each result lists the positions of the input chunks that went into it. Pass chunks from `chunkText` or `chunkCode`, or from `chunkMarkdown` when the chunk text is the document slice.

<br />

<h2 id="truncation">🪚 Cutting a document down</h2>

`truncateMarkdownToTokens` keeps the start of a document within `maxTokens`. A document that fits comes back unchanged. A document that fits once the whitespace at its end is removed comes back without it, and without a marker, because no block was left out. Otherwise it keeps as many whole blocks as fit, then the sentences that fit of the next block when that block is text, and adds a marker that says what was left out. A code fence or a table that does not fit is left out whole.

```ts
import { truncateMarkdownToTokens } from "@sgx4u/chunk-toolkit";

truncateMarkdownToTokens({
    markdown: "# A\n\nOne two.\n\nThree four.",
    maxTokens: 5,
    countTokens: countWords,
    marker: () => "[cut]",
});
// { markdown: "# A\n\nOne two.\n\n[cut]", truncated: true, omittedBlocks: 1, tokenCount: 5 }
```

The default marker is a comment such as `<!-- truncated: 3 blocks, ~120 tokens omitted -->`. Pass `marker` to write your own from the two numbers, or return `""` to add nothing. The marker's tokens count towards `maxTokens`.

<br />

<h2 id="text-truncation">✂️ Cutting a text down</h2>

`truncateTextToTokens` keeps a plain text within `maxTokens`. By default it keeps the start. Pass `keep: "end"` to keep the end with the marker first, or `keep: "both"` to keep a start and an end with the marker between them. Use it for a log, a transcript or a message, where a line that starts with `#` or `|` must not be read as Markdown. Use `truncateMarkdownToTokens` for a Markdown document, where a code fence or a table should stay whole.

A text that fits comes back unchanged. A text that fits once the whitespace at its end is removed (around it, for `"end"` and `"both"`) comes back without it, and without a marker, because nothing was left out. Otherwise it keeps the part of the text that fits together with the marker, cut at the largest natural boundary: whole paragraphs, then whole lines of the paragraph that does not fit, then whole sentences, then whole words. A word is cut between characters only when no whole word fits: the first word of a kept start, or the last word of a kept end.

```ts
import { truncateTextToTokens } from "@sgx4u/chunk-toolkit";

truncateTextToTokens({
    text: "# Not a heading\n\nOne two three.\n\nFour five six. Seven eight.",
    maxTokens: 8,
    countTokens: countWords,
    marker: () => "[cut]",
});
// { text: "# Not a heading\n\nOne two three.\n\n[cut]", truncated: true, tokenCount: 8 }
```

With the default `keep: "start"`, the result is the kept part, a blank line, then the marker. With `keep: "end"` the marker comes first. With `keep: "both"` the marker sits between the kept start and the kept end. When nothing fits, it is the marker alone. The default marker is plain text, such as `[truncated: ~120 tokens omitted]`. Pass `marker` to write your own from the number of tokens left out, or return `""` to add nothing. The marker's tokens count towards `maxTokens`, and a `maxTokens` below the marker's own size throws `RangeError`.

<br />

<h2 id="messages">💬 Fitting a chat history</h2>

`truncateMessagesToTokens` keeps the leading system messages and the newest messages that fit, as one run up to the last message. The run does not start at a tool result (a `tool` or `function` message, a `tool_result` block, a `functionResponse` part or a `function_call_output` item), so a result stays with the call it answers. Nor does it start at the item after a `reasoning` item. Messages are counted as in `chunkMessages`; pass `canStartRun` to choose differently. If the system messages or the last group do not fit, the call throws `RangeError`.

<br />

<h2 id="json-truncation">🧾 Shortening JSON</h2>

`truncateJsonToTokens` returns valid JSON text within `maxTokens`. Long strings and long arrays are cut together, so a list of records keeps its first records with readable fields instead of many empty ones, and the output says how much was left out. Every object key stays. When even the smallest form does not fit, the call throws `RangeError`.

<br />

<h2 id="budget">🧺 Picking passages</h2>

`selectWithinTokenBudget` walks ranked items best first and keeps those that fit. An item that does not fit is skipped, and a later smaller item can still be kept. Pass `separator` when the chosen texts will be joined with that text.

<br />

<h2 id="diverse">🎯 Picking diverse passages</h2>

`selectDiverseChunks` picks up to `limit` items by [maximal marginal relevance](../../glossary.md): each pick is the remaining item that is close to the query and unlike the items already picked. `relevanceWeight` 1 is relevance only. A tie keeps the earliest item. The result is in pick order, which is the order to put the items in a prompt before `selectWithinTokenBudget`. Pass `getEmbedding` when an item does not carry an `embedding` field.

<br />

<h2 id="batches">📦 Grouping items into batches</h2>

`batchByTokens` walks items in order and fills batches for a model request that limits both the tokens and, with `maxItems`, the number of inputs. An item goes into the current batch when the batch's token total and item count stay within the limits; otherwise a new batch starts. The tokens of a batch are the sum of its items' counts, with no separator, because each item is a separate input. An item whose own count is above `maxTokens` throws `RangeError`. Empty input gives `[]`. The result holds the same item objects.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/chunk-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/token-toolkit`, and only its small estimate reaches your bundle. Every function is listed in the [Functions section of the package README](../../../packages/chunk/README.md#functions); the JSDoc above each one documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
