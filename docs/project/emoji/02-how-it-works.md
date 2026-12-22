<div align="center">
<h1 align="center">⚙️ How @sgx4u/emoji-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [One emoji, many code points](#one-emoji)
- [Shortcodes](#shortcodes)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="one-emoji">🧩 One emoji, many code points</h2>

A flag is two code points and a family can be seven. The package reads what a person sees, so each of them is one emoji.

```ts
import { extractEmojis } from "@sgx4u/emoji-toolkit";

extractEmojis("👨‍👩‍👧 in 🇮🇳");
// ["👨‍👩‍👧", "🇮🇳"]
```

<br />

<h2 id="shortcodes">⌨️ Shortcodes</h2>

A code between colons becomes its emoji. A code the table does not hold stays in the text, so a time such as `10:30` is safe.

```ts
import { replaceEmojiShortcodes } from "@sgx4u/emoji-toolkit";

replaceEmojiShortcodes("ship it :rocket: at 10:30");
// "ship it 🚀 at 10:30"

replaceEmojiShortcodes(":not_a_code:");
// ":not_a_code:"
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/emoji-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/string-toolkit`, and only the functions used from it reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
