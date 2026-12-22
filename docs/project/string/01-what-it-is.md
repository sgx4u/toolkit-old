<div align="center">
<h1 align="center">🔤 What @sgx4u/string-toolkit Is 🔤</h1>

<h3 align="center">Grapheme-safe text helpers: case, slicing, search, comparison, escaping, encoding and English word forms, built on Intl.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/string-toolkit` is a set of 202 functions for the text work that `String` and `Intl` leave you to write yourself: count what a reader sees as one character, cut a family emoji without splitting it, change case, search without landing inside a [grapheme](../../glossary.md#string-words), measure how far two texts are, escape HTML, encode Base64, or write `2 apples`. It never changes the text you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Count graphemes, [code points](../../glossary.md#string-words), [code units](../../glossary.md#string-words), bytes, words, sentences, lines and [display width](../../glossary.md#string-words)
- Take, drop, slice, reverse, pad, wrap, indent and truncate text
- Change case, slugify, transliterate and build a file name
- Search, replace, split and extract URLs, emails, hashtags, mentions, numbers, fenced code blocks, Markdown headings and Markdown links
- Compare two texts, score similarity, find the closest candidate, rank a fuzzy query, rank texts against a query and diff two texts
- Match a path against a glob, and read or apply a unified diff
- Escape and unescape HTML, CSV, Markdown, a JavaScript string, a regular expression and a SQL `LIKE` pattern, and read or write CSV, `.env` text and logfmt
- Encode and decode Base64, Base64 URL, hexadecimal and punycode
- Write English plurals, ordinals, articles, counts, number words, Roman numerals and Porter2 stems
- Mask a string, an email, a card number or a phone number, redact secrets, quote text and split or quote POSIX shell arguments
- Line up a text table or a Markdown table, and split Markdown front matter from the body
- Find emoji, drop stop words, count keywords, guess a language and read text direction
- Number a taken name, turn typographic punctuation into plain punctuation, and turn ASCII quotes into typographic punctuation
- Read a `Link` header, an `Accept-Language` header, a conventional commit and a number written for a locale

Each area has its own list in the [Functions section of the package README](../../../packages/string/README.md#functions).

Checking a format, such as an email address, a URL, a UUID or an IBAN, is the job of [`@sgx4u/validate-toolkit`](../validate/README.md).

<br />

<h2 id="design">🚧 What it is built on</h2>

- It uses `Intl` for graphemes, words, sentences and locale case.
- It trusts your types. A function takes what its types say, and TypeScript reports a wrong call. See [How it works](./02-how-it-works.md#types).
- One character is a grapheme unless you pass `unit`. See [How it works](./02-how-it-works.md#units).
- Every option goes on the call. If you want the same `locale` everywhere, write a small wrapper function.
- Nothing throws. A text function returns text. A predicate gives `false`. A list function gives an empty list. `undefined` is kept for a real "no answer".

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
