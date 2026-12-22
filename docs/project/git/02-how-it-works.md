<div align="center">
<h1 align="center">⚙️ How @sgx4u/git-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Breaking changes](#breaking)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="breaking">💥 Breaking changes</h2>

A `!` before the colon and a `BREAKING CHANGE` footer both make `breaking` true.

```ts
import { parseConventionalCommit } from "@sgx4u/git-toolkit";

parseConventionalCommit(
    "feat(api)!: rename a field\n\nBREAKING CHANGE: id is now key",
);
// {
//     type: "feat",
//     scope: "api",
//     breaking: true,
//     description: "rename a field",
//     body: undefined,
//     footers: [{ token: "BREAKING CHANGE", value: "id is now key" }],
// }
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/git-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
