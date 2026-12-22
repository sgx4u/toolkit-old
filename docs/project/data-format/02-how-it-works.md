<div align="center">
<h1 align="center">⚙️ How @sgx4u/data-format-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [What is written reads back](#round-trip)
- [Values are text](#values)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="round-trip">🔁 What is written reads back</h2>

A reader and its writer follow the same quoting rules, so a field with a comma, a quote or a line break survives.

```ts
import { formatCsv, parseCsv } from "@sgx4u/data-format-toolkit";

const text = formatCsv({ rows: [["a", "x,y"]] });
// 'a,"x,y"\r\n'

parseCsv(text);
// [["a", "x,y"]]
```

<br />

<h2 id="values">🔤 Values are text</h2>

A reader does not guess types. `"3000"` stays text, and you decide what is a number. A bare logfmt key has no value, so it is `true`.

```ts
import { parseDotenv, parseLogfmt } from "@sgx4u/data-format-toolkit";

parseDotenv("PORT=3000\n");
// { PORT: "3000" }

parseLogfmt('level=info msg="user saved" ok');
// { level: "info", msg: "user saved", ok: true }
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/data-format-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
