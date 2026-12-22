<div align="center">
<h1 align="center">⚙️ How @sgx4u/glob-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [The syntax](#syntax)
- [Hidden files](#dot)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="syntax">✳️ The syntax</h2>

`*` stays inside one folder and `**` crosses folders. `{a,b}` is a choice and `[abc]` is one character of a set.

```ts
import { matchesGlob } from "@sgx4u/glob-toolkit";

matchesGlob({ path: "src/a/b.ts", pattern: "src/*.ts" });
// false

matchesGlob({ path: "src/a/b.ts", pattern: "src/**/*.ts" });
// true

matchesGlob({ path: "photo.png", pattern: "*.{png,jpg}" });
// true
```

<br />

<h2 id="dot">👻 Hidden files</h2>

A name that starts with a dot is matched only when the pattern has the dot, or with `dot: true`.

```ts
import { matchesGlob } from "@sgx4u/glob-toolkit";

matchesGlob({ path: ".env", pattern: "*" });
// false

matchesGlob({ path: ".env", pattern: "*", dot: true });
// true
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/glob-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
