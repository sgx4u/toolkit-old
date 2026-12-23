<div align="center">
<h1 align="center">📝 What @sgx4u/markdown-toolkit Is 📝</h1>

<h3 align="center">Reads headings, sections, links, tables, code blocks and front matter from Markdown, changes its links, strips it to plain text, closes a cut-off reply, writes code blocks, tables and escaped text, and converts HTML to Markdown.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/markdown-toolkit` is a set of 13 functions for Markdown as text: list its headings, links and tables, cut it into sections, take out its code blocks and [front matter](../../glossary.md#markdown-words), change its links, turn it into plain text, close a cut-off reply, write code blocks, tables and escaped text, and convert HTML to Markdown. It never changes what you give it, and it never throws an error of its own. It depends on [`@sgx4u/string-toolkit`](../string/README.md) and [`@sgx4u/html-toolkit`](../html/README.md).

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- List the headings of a document with their GitHub anchors, for a table of contents
- List every link and image, with its address and title, and change the addresses
- Cut a document into sections by heading, such as one version of a changelog
- Read tables as rows
- Show a model reply while it streams, without half-written marks
- Take the code blocks out of a document or a model reply
- Separate the front matter from the body
- Turn a document into plain text for a preview or a search index
- Escape text so Markdown shows it as it is
- Write rows as a table that lines up, and code as a block it cannot break out of
- Convert a web page or a fragment to Markdown

The [Functions section of the package README](../../../packages/markdown/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
