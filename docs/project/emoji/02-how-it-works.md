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
- [Pickers and skin tones](#pickers)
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

Many emoji are often typed without the invisible U+FE0F, such as `❤` or `✈`, and count as emoji. Other characters that are text by default do not, such as `©`, `®`, `™`, digits, arrows, `⌨`, `▶`, card suits such as `♥`, ticks and crosses such as `✔`, and `♀` and `♂`.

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

A code with a Latin letter or a digit directly before or after it is part of a longer text and stays, so `urn:a:b` and `12:100:00` do not change. Two codes in a row are both read. Slack's `:skin-tone-2:` to `:skin-tone-6:` after an emoji or its code sets its tone, whatever follows it.

`replaceEmojisWithShortcodes` goes the other way. An emoji without a skin tone next to a Latin letter or a digit gives a code that is not read back.

```ts
import { replaceEmojisWithShortcodes } from "@sgx4u/emoji-toolkit";

replaceEmojisWithShortcodes("nice 👋🏽");
// "nice :wave::skin-tone-4:"
```

<br />

<h2 id="pickers">🎛️ Pickers and skin tones</h2>

`listEmojis` gives the emoji in the order and groups of Unicode Emoji 18.0, without skin-tone variants. `searchEmojis` matches shortcodes, English names and keywords, and puts the best matches first. `setEmojiSkinTone` gives every person in an emoji the same tone, or takes the tones off.

```ts
import { searchEmojis, setEmojiSkinTone } from "@sgx4u/emoji-toolkit";

searchEmojis({ query: "lol", limit: 1 }).length;
// 1

setEmojiSkinTone({ emoji: "👋🏽", tone: "none" });
// "👋"
```

A device with older emoji fonts cannot show the latest emoji of the list. `hasEmoji` and the functions that follow its rule know the emoji of your runtime's Unicode version, which can be behind the list.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/emoji-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/string-toolkit`, and only the functions used from it reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
