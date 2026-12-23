<div align="center">
<h1 align="center">🔖 What @sgx4u/version-toolkit Is 🔖</h1>

<h3 align="center">Reads and compares versions, tests them against npm ranges and makes the next one.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/version-toolkit` works on [version](../../glossary.md#version-words) numbers such as `1.4.0` and `2.0.0-rc.1`. It reads them, orders them, tests them against ranges as written in a `package.json`, and makes the next one. It never changes what you give it, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Show an "update required" screen when the app is older than a minimum
- Check a client or a plugin against a supported range
- Pick the newest stable release from Git tags
- Make the next version in a release script
- Warn about a breaking update
- Read the version out of the output of `--version`

It leaves out calendar versions with leading zeros such as `24.04`, the rules of Python and Maven, sorting (use `compareVersions`), questions about two ranges, and a check of whether text is a range.

The [Functions section of the package README](../../../packages/version/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
