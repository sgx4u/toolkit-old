<div align="center">
<h1 align="center">🔍 What @sgx4u/search-toolkit Is 🔍</h1>

<h3 align="center">Searches lists of text and objects: typo-tolerant search, query filters, quote finding, fuzzy matches, BM25 ranking and rank fusion.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/search-toolkit` is a set of 10 functions for finding and ranking text and items in a list you already hold. It needs no index and no server. It never changes what you give it, and it has one dependency, `@sgx4u/string-toolkit`.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Search a table of customers, products or settings from one box, with typos allowed
- Filter a list with a query such as `is:open -author:bob`
- Check that a quoted passage is in its source, and highlight it
- Suggest what someone meant by a mistyped word
- Build a command palette that matches `gco` to `git checkout`, with ranges to highlight
- Rank texts for a query with BM25
- Join a keyword ranking and an embedding ranking
- Compare two embeddings
- Read `-word`, `"a phrase"` and `field:value` from a search box

The [Functions section of the package README](../../../packages/search/README.md#functions) lists every function.

It keeps no index between calls, so each search reads every item again. It does not make embeddings or store anything.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
