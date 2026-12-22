<div align="center">
<h1 align="center">⚙️ How @sgx4u/redact-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [How much stays visible](#how-much)
- [What redactSecrets cannot see](#limits)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="how-much">👁️ How much stays visible</h2>

Each mask has a safe default and takes a length. The mask character is yours to choose.

```ts
import { maskEmail, maskPhoneNumber } from "@sgx4u/redact-toolkit";

maskPhoneNumber({ text: "555-0147", unmaskedEndLength: 2 });
// "***-**47"

maskEmail({ text: "jane@example.com", unmaskedDomain: false });
// "j***@*******.***"
```

<br />

<h2 id="limits">⚠️ What redactSecrets cannot see</h2>

A key from a known service has a prefix, so it is found with certainty. A password that is an ordinary word looks like any other word, so it stays. Keep such values out of the text in the first place.

```ts
import { redactSecrets } from "@sgx4u/redact-toolkit";

redactSecrets("password is hunter2");
// "password is hunter2"
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/redact-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/string-toolkit`, and only the functions used from it reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
