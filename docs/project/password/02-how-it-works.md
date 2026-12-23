<div align="center">
<h1 align="center">⚙️ How @sgx4u/password-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [The policy](#policy)
- [The strength](#strength)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="policy">📋 The policy</h2>

The default is at least 8 characters with a lowercase letter, an uppercase letter, a number and a symbol. Turn off what you do not need.

```ts
import { isStrongPassword } from "@sgx4u/password-toolkit";

isStrongPassword({
    text: "a long sentence is fine",
    minimumLength: 15,
    requireUppercase: false,
    requireNumber: false,
    requireSymbol: false,
});
// true
```

<br />

<h2 id="strength">🧮 The strength</h2>

The estimate covers the password with the parts that are cheapest to guess: common passwords, dates, keyboard rows, repeats. Pass what you know about the person, so their name does not count as strong. Each text and each word of it with 3 characters or more is looked for, ignoring capitals; 2 are enough in Chinese, Japanese, Korean, Thai, Lao, Khmer and Burmese writing. Only the first 100 characters of a password are read, counted as `text.length` counts them.

```ts
import { getPasswordStrength } from "@sgx4u/password-toolkit";

getPasswordStrength("password");
// { score: 0, guessesLog10: 0, reasons: ["commonPassword"] }

getPasswordStrength({
    text: "alice1987",
    userInputs: ["alice@example.com"],
}).reasons;
// ["userInput", "year"]
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/password-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
