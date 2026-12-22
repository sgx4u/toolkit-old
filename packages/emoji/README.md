<div align="center">
<h1 align="center">⚙️ @sgx4u/emoji-toolkit ⚙️</h1>

<h3 align="center">Finds emoji in text, removes them, names them, and turns shortcodes such as :smile: into emoji.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/emoji-toolkit` is 5 functions for the emoji in a text: find them, check for them, remove them, name them, and write `:smile:` as 😄. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends only on [`@sgx4u/string-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/string#readme), which decides what an emoji is.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/emoji-toolkit       # pnpm
npm install @sgx4u/emoji-toolkit    # npm
yarn add @sgx4u/emoji-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    extractEmojis,
    getEmojiName,
    hasEmoji,
    removeEmojis,
    replaceEmojiShortcodes,
} from "@sgx4u/emoji-toolkit";

hasEmoji("done 🎉");
// true

extractEmojis("a😀b🇺🇸");
// ["😀", "🇺🇸"]

removeEmojis("done 🎉");
// "done "

getEmojiName("👍🏻");
// "thumbs up: light skin tone"

replaceEmojiShortcodes("hello :smile:");
// "hello 😄"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **An emoji is one grapheme.** A flag, a skin tone or a family is several code points and one emoji. It is found, removed and named as one.
- **Unknown stays as it is.** A shortcode that is not in the table is left in the text, and `getEmojiName` gives `undefined` for text that is not an emoji.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/FUNCTIONS.md) lists all 5 in one table; `pnpm functions` writes it and these lines.

<h3 id="find">Find and remove</h3>

Look for emoji in a text, or take them out.

- [`hasEmoji`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/has-emoji/has-emoji.ts) — Reports whether the text contains an emoji grapheme.
- [`extractEmojis`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/extract-emojis/extract-emojis.ts) — Lists the emoji graphemes of the text.
- [`removeEmojis`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/remove-emojis/remove-emojis.ts) — Removes emoji graphemes from the text.

<h3 id="names">Names and shortcodes</h3>

Turn an emoji into a name, and a shortcode into an emoji.

- [`getEmojiName`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/get-emoji-name/get-emoji-name.ts) — Returns the English CLDR short name of an emoji.
- [`replaceEmojiShortcodes`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/replace-emoji-shortcodes/replace-emoji-shortcodes.ts) — Replaces `:shortcode:` aliases with the matching emoji.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
