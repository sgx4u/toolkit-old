<div align="center">
<h1 align="center">⚙️ How @sgx4u/india-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Nothing throws](#contract)
- [Reading an identifier](#reading)
- [What a result does not show](#limits)
- [Checks, formats and masks](#elsewhere)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Nothing throws</h2>

Each function takes a string. Text that is not valid gives `undefined`. Letter case and spaces around the text do not matter.

<br />

<h2 id="reading">📖 Reading an identifier</h2>

```ts
import { parseGstin, parsePan } from "@sgx4u/india-toolkit";

parsePan("abcpd1234f");
// { pan: "ABCPD1234F", holderType: "individual" }

parseGstin("27ABCPD1234F1ZD");
// undefined, because the check digit is wrong
```

<br />

<h2 id="limits">🛡️ What a result does not show</h2>

A result means the text has the right shape, and for a GSTIN the right check digit. It does not mean the number was issued.

<br />

<h2 id="elsewhere">🧭 Checks, formats and masks</h2>

- Yes or no checks, including `isUpiId`, are in [`validate`](../validate/README.md).
- Mobile numbers are in [`phone`](../phone/README.md).
- Masking is in [`redact`](../redact/README.md).

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/india-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The JSDoc above each function documents it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
