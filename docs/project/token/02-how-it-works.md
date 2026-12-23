<div align="center">
<h1 align="center">⚙️ How @sgx4u/token-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed](#contract)
- [Count or estimate](#which)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed</h2>

No function changes a value you pass in, and ordinary text never throws. The one exception: `countTokens` throws a `RangeError` when a text holds a character above U+00FF, such as `€` or a Chinese character, and an unbroken run of millions of letters or symbols. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="which">⚖️ Count or estimate</h2>

Use `countTokens` when you pay per token or fill a prompt to its limit, and your model uses `o200k_base`. Use `estimateTokenCount` in a browser, or for another model, when a rough count is enough.

```ts
import { countTokens, estimateTokenCount } from "@sgx4u/token-toolkit";

const text = "Tokens are pieces of words.";

countTokens(text);
// 6

estimateTokenCount(text);
// 8
```

The estimate reads each character once. Letters and spaces cost a part of a token, and digits, symbols and capitals inside a word cost more. A space before a digit costs a whole token. It is usually on the high side, but not for every text: columns of numbers, minified code, random letters and some scripts can count under. Keep a margin below a hard limit. The JSDoc of `estimateTokenCount` says what was measured.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/token-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
