<div align="center">
<h1 align="center">✳️ What @sgx4u/glob-toolkit Is ✳️</h1>

<h3 align="center">Matches paths against glob patterns, turns a glob into a regular expression, and escapes names.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/glob-toolkit` is a set of 3 functions for [glob](../../glossary.md#glob-words) patterns. It works on text only and never reads the disk, so it runs in a browser too. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Check whether a path matches a glob, or a list of globs with `!` exclusions
- Get a regular expression for a glob
- Escape a file or folder name so a pattern matches only that name

The [Functions section of the package README](../../../packages/glob/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

It leaves out reading folders and files, and `.gitignore` files, which have rules of their own.

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
