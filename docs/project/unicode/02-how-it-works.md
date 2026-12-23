<div align="center">
<h1 align="center">⚙️ How @sgx4u/unicode-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Hidden characters](#hidden)
- [Look-alikes](#look-alikes)
- [Scripts](#scripts)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="hidden">🫥 Hidden characters</h2>

Each found character has a kind: `tag`, `invisible`, `bidi`, `variation-selector`, `control` or `blank`. Pass `kinds` to act on some of them only. A character that does its normal work, such as the joiner inside a family emoji or between Persian letters, is not found. A zero width joiner directly after an Arabic letter is left too, as Persian writes its year mark that way. A zero width non-joiner is also left before an Arabic letter when a letter or digit comes first, as Persian writes it after a number. A hidden character never makes its neighbour ordinary, so stripped text has nothing hidden left.

```ts
import {
    escapeHiddenCharacters,
    hasHiddenCharacters,
    stripHiddenCharacters,
} from "@sgx4u/unicode-toolkit";

escapeHiddenCharacters("pay\u200Bpal");
// "pay<U+200B>pal"

hasHiddenCharacters("👨‍👩‍👧");
// false

stripHiddenCharacters({ text: "a\u200B\u202Eb", kinds: ["bidi"] });
// "a\u200Bb"
```

`revealHiddenText` reads what was smuggled in: ASCII written as tag characters, or bytes written as variation selectors and read as UTF-8. Selectors count only when two or more stand together, so an ordinary emoji is left alone. Text written in zero width characters is not read, as there is no single way to write it.

```ts
import { revealHiddenText } from "@sgx4u/unicode-toolkit";

revealHiddenText("\u{1F600}\u{E0162}\u{E0165}\u{E015E}");
// "run"
```

<br />

<h2 id="look-alikes">👯 Look-alikes</h2>

A skeleton is the form two look-alike texts share. It is for comparing only: it changes plain letters too, so `m` becomes `rn`. Case is kept.

```ts
import { areConfusable, toConfusableSkeleton } from "@sgx4u/unicode-toolkit";

toConfusableSkeleton("m1");
// "rnl"

areConfusable({ first: "paypal", second: "p\u0430ypal" });
// true
```

The table does not hold every look-alike: `0` matches a capital `O` but not `o`, so `g00gle` is not confusable with `google`.

<br />

<h2 id="scripts">🔤 Scripts</h2>

`isMixedScript` allows Latin together with Japanese, Korean or Chinese writing, and reports every other mix. A character that only some scripts use, such as the Japanese long vowel mark, counts as one of those scripts. A name written wholly in look-alike letters of one script is not mixed, so check it with `areConfusable` too.

```ts
import { getScripts, isMixedScript } from "@sgx4u/unicode-toolkit";

getScripts("Hello, мир");
// ["Cyrillic", "Latin"]

isMixedScript("Tokyo 東京");
// false
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/unicode-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The look-alike table is the large part, and only `toConfusableSkeleton` and `areConfusable` bring it in. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
