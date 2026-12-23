<div align="center">
<h1 align="center">🔀 What @sgx4u/diff-toolkit Is 🔀</h1>

<h3 align="center">Compares two texts by line, word or character, lists the rows of a diff view, and writes, reads, applies and reverts unified diffs.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/diff-toolkit` is a set of 6 functions for the difference between two texts. It finds what changed, writes it as the [unified diff](../../glossary.md#diff-words) that `git diff` prints, reads such a diff, applies it and takes it back. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- List what was added, removed and kept between two texts, by line, word or character
- Write the change as a unified diff, with as many lines of context as you want
- Read a unified diff or the output of `git diff` as files, hunks and lines
- Apply a patch to a text, also when the lines have moved, and take it back
- Draw a side by side or inline diff view with line numbers and changed words

It does not merge three versions of a text, read files or render HTML.

The [Functions section of the package README](../../../packages/diff/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
