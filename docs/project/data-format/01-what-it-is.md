<div align="center">
<h1 align="center">🗂️ What @sgx4u/data-format-toolkit Is 🗂️</h1>

<h3 align="center">Reads and writes CSV, .env, logfmt and subtitle text.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/data-format-toolkit` is a set of 16 functions for four plain-text formats programs pass around: CSV files, `.env` files, [logfmt](../../glossary.md#data-format-words) lines and subtitle files. Each format has a reader and a writer. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Read CSV as rows or as records with a header, with any delimiter
- Write rows or records as CSV, and guard a spreadsheet against formulas
- Quote one CSV field
- Read and write CSV row by row for a file too large for memory
- Help a user import a file: guess the delimiter, list what to fix, match the header to your columns and convert the cells
- Read and write `.env` text, expand `$NAME`, and change values without losing comments
- Read and write a logfmt line
- Read and write SRT and WebVTT subtitles

The [Functions section of the package README](../../../packages/data-format/README.md#functions) lists every function.

<br />

<h2 id="what-it-leaves-out">🚫 What it leaves out</h2>

Formats with nested values, such as JSON, YAML and TOML. Reading and writing files: you give it text or a stream. A schema check of your rows.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
