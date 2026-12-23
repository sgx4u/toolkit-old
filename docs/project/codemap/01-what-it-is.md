<div align="center">
<h1 align="center">📝 What @sgx4u/codemap-toolkit Is 📝</h1>

<h3 align="center">Turns a TypeScript repository into a drill-down code map, checks its agent-written notes and its docs in CI, and draws it as one HTML file.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/codemap-toolkit` is the `codemap` command. It reads your TypeScript sources, asks you (or your agents) to say in a sentence what each part means, and keeps those sentences honest: CI fails when the code changes under them. It also draws the result as a map you can click through, and checks a `docs/` folder.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- See a repository as a map, from packages down to functions
- Know which notes are missing or out of date
- Fail a pull request that forgot the notes
- Ask what a function uses, and what a change to it can break
- Find files that import each other
- Keep task lists in a docs folder without editing them by hand
- Check the links, ids and frontmatter of a docs folder

It does not write the notes, and it never calls a language model.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
