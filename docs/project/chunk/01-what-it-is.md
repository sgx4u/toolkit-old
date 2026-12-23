<div align="center">
<h1 align="center">✂️ What @sgx4u/chunk-toolkit Is ✂️</h1>

<h3 align="center">Splits text, Markdown, code, HTML, JSON, tables, transcripts, chats and embedded segments into chunks, joins retrieved chunks, groups items into batches, picks diverse passages, and cuts a text, a Markdown document, a chat history or a JSON value down to one.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

A language model reads a limited number of tokens at a time. `@sgx4u/chunk-toolkit` is a set of 18 functions for fitting text into that limit: split a long text, a Markdown document, source code, HTML, JSON, a table, a subtitle transcript, pages or other segments, or a chat history into chunks you can embed and search, split sentences or paragraphs you have already embedded where neighbouring embeddings diverge, join retrieved chunks of one document so a prompt repeats nothing, group items into batches that fit a token limit, keep the start, the end or both ends of a text, or only the start of a document, when it must fit one prompt, fit a chat history, shorten JSON, pick ranked passages that fit a budget, and pick passages that match a query and differ from each other. It never changes the text you give it. Its one dependency is [`@sgx4u/token-toolkit`](../token/README.md), which estimates a token count when you pass no counter.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Split plain text into chunks that end at paragraphs, lines, sentences or words
- Split Markdown so a chunk starts at a heading where it can, and a code block or a table stays whole
- Split source code at blank lines and indentation, without a parser
- Split HTML between block elements, with the open elements written again around each chunk
- Split JSON so each chunk is valid JSON and keeps the path from the root
- Split a table so every chunk repeats the header, as Markdown or as CSV
- Split SRT or WebVTT on cue boundaries, with times and speakers
- Group the pages of a document, or other segments, into chunks that say which pages they hold
- Split a chat history into chunks that fit a token limit, without separating a tool result from its call
- Split sentences or paragraphs you have embedded, cutting where neighbouring embeddings diverge
- Join retrieved chunks of one document that overlap or touch, so a prompt repeats nothing
- Know where each chunk came from: its offsets in the input, and the headings it sits under
- Repeat the end of one chunk at the start of the next, so a search hit keeps its context
- Cut a Markdown document down to a token limit and note what was left out
- Cut a plain text, such as a log or a transcript, down to a token limit and note what was left out, keeping the start, the end or both
- Fit a chat history by keeping the system messages and the newest turns that fit
- Shorten a JSON value to valid JSON text within a token limit
- Pick ranked passages that fit a token budget
- Pick passages that match a query and differ from each other, in the order to put them in a prompt
- Group items into batches that fit a token limit and an optional item-count limit
- Count tokens with your model's tokenizer, or let the package estimate them

Each function has its own line in the [Functions section of the package README](../../../packages/chunk/README.md#functions).

<br />

<h2 id="design">🚧 What it is built on</h2>

- You bring the tokenizer. The package calls the `countTokens` you pass, and estimates when you pass nothing. [`@sgx4u/token-toolkit`](../token/README.md) has a counter for OpenAI's `o200k_base` encoding.
- The limit is a promise. No chunk and no truncated text or document counts more than the `maxTokens` you passed.
- It trusts your types. A function takes what its types say, and TypeScript reports a wrong call. See [How it works](./02-how-it-works.md#types).
- It reads Markdown at the top level: headings, code fences, tables and blocks of text. A code block inside a quote, or indented four spaces or more, is part of the text around it.
- Every option goes on the call. If you want the same sizes everywhere, write a small wrapper function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

It is on npm as [`@sgx4u/chunk-toolkit`](https://www.npmjs.com/package/@sgx4u/chunk-toolkit). What each version changed is in the package's [changelog](../../../packages/chunk/CHANGELOG.md).

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
