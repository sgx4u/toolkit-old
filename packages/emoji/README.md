<div align="center">
<h1 align="center">⚙️ @sgx4u/emoji-toolkit ⚙️</h1>

<h3 align="center">Finds, names and searches emoji, sets their skin tone, and turns them into shortcodes such as :smile: and back.</h3>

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

`@sgx4u/emoji-toolkit` is 9 functions for emoji: find them in a text, check for them, remove them, name them, list and search them, set their skin tone, and turn `:smile:` into 😄 and back. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends only on [`@sgx4u/string-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/string#readme), which splits the text into graphemes.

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
    listEmojis,
    removeEmojis,
    replaceEmojiShortcodes,
    replaceEmojisWithShortcodes,
    searchEmojis,
    setEmojiSkinTone,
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

replaceEmojisWithShortcodes("hello 😄");
// "hello :smile:"

listEmojis({ group: "Flags" }).length > 250;
// true

searchEmojis({ query: ":smile", limit: 2 }).map((match) => match.emoji);
// ["😄", "😀"]

setEmojiSkinTone({ emoji: "👋", tone: "medium" });
// "👋🏽"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **An emoji is one grapheme.** A flag, a skin tone or a family is several code points and one emoji. It is found, removed and named as one.
- **The runtime's Unicode version counts.** `hasEmoji`, `extractEmojis`, `removeEmojis` and `replaceEmojisWithShortcodes` know the emoji of your runtime, which can be behind the list of `listEmojis`.
- **Unknown stays as it is.** A shortcode that is not in the table is left in the text, `setEmojiSkinTone` gives back text that takes no tone, and `getEmojiName` gives `undefined` for text that is not an emoji.
- **A shortcode stands apart from words.** A code with a Latin letter or a digit directly before or after it is left as it is, so `urn:a:b` does not change. A skin-tone code directly after an emoji or its code is read whatever follows it.
- **Each function carries only its data.** The names, shortcodes, keywords, order and skin tones are separate modules, so `hasEmoji` stays small.
- **Emoji data.** Names, keywords, order and skin tones are from Unicode Emoji 18.0 and CLDR 49, under the [Unicode License v3](https://www.unicode.org/license.txt). Shortcodes are from [gemoji](https://github.com/github/gemoji), under the MIT License. Each data file holds its notice.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/FUNCTIONS.md) lists all 9 in one table; `pnpm functions` writes it and these lines.

<h3 id="find">Find and remove</h3>

Look for emoji in a text, or take them out.

- [`hasEmoji`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/has-emoji/has-emoji.ts) — Reports whether the text contains an emoji grapheme.
- [`extractEmojis`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/extract-emojis/extract-emojis.ts) — Lists the emoji graphemes of the text.
- [`removeEmojis`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/remove-emojis/remove-emojis.ts) — Removes emoji graphemes from the text.

<h3 id="names">Names and shortcodes</h3>

Turn an emoji into a name or a shortcode, and a shortcode into an emoji.

- [`getEmojiName`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/get-emoji-name/get-emoji-name.ts) — Returns the English CLDR short name of an emoji.
- [`replaceEmojiShortcodes`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/replace-emoji-shortcodes/replace-emoji-shortcodes.ts) — Replaces `:shortcode:` aliases with the matching emoji.
- [`replaceEmojisWithShortcodes`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/replace-emojis-with-shortcodes/replace-emojis-with-shortcodes.ts) — Writes the emoji of a text as `:shortcode:` aliases.

<h3 id="pickers">Pickers and reactions</h3>

Build an emoji picker, an autocomplete or a reaction bar.

- [`listEmojis`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/list-emojis/list-emojis.ts) — Lists every emoji in the order of an emoji picker.
- [`searchEmojis`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/search-emojis/search-emojis.ts) — Finds the emoji that match what a user types, best first.
- [`setEmojiSkinTone`](https://github.com/sgx4u/toolkit/blob/release/emoji-toolkit/v1/packages/emoji/src/set-emoji-skin-tone/set-emoji-skin-tone.ts) — Gives an emoji a skin tone, changes it or takes it off.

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
