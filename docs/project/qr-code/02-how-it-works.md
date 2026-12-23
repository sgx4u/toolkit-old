<div align="center">
<h1 align="center">⚙️ How @sgx4u/qr-code-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [The picture](#picture)
- [The grid](#grid)
- [Size and damage](#size)
- [Two-factor and UPI codes](#uses)
- [What you can import](#import)

<br />

<h2 id="picture">🖼️ The picture</h2>

```ts
import { formatQrCodeSvg } from "@sgx4u/qr-code-toolkit";

formatQrCodeSvg({
    text: "https://example.com",
    title: "Open example.com",
    color: "#111827",
});
// '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 33 33" …</svg>'
```

The picture has no size of its own and fills its container. It keeps 4 light squares around the code, which scanners need to find it. The background is white unless you choose another, so the code also works on a dark page. Keep the dark squares much darker than the background. A color that is not valid CSS, such as a misspelled name, is drawn black, so a misspelled background hides the code. A blank color is read as omitted.

A title makes the SVG an image with a name for screen readers. The colors and the title are escaped, so text from a user cannot add markup.

<br />

<h2 id="grid">🔲 The grid</h2>

```ts
import { createQrCode } from "@sgx4u/qr-code-toolkit";

const code = createQrCode("HELLO WORLD");
// { version: 1, size: 21, errorCorrection: "medium", modules: […] }
```

`modules[row][column]` is `true` for a dark square. The grid has no margin, so add 4 light squares on every side when you draw it.

<br />

<h2 id="size">📏 Size and damage</h2>

A longer text needs a larger code. The smallest of the 40 versions that holds it is picked; `minimumVersion` of `createQrCode` asks for at least a certain size, so several codes look alike.

`errorCorrection` says how much of a code can be dirty or covered and still be read: `"low"` about 7%, `"medium"` (the default) 15%, `"quartile"` 25% and `"high"` 30%. A higher level makes a denser code.

A text of digits, or of capital letters, digits, spaces and `$ % * + - . / :`, takes less space than other text. Other text is stored as UTF-8 bytes. A text that fits no version gives `undefined`.

```ts
import { createQrCode } from "@sgx4u/qr-code-toolkit";

createQrCode("a".repeat(2954));
// undefined
```

<br />

<h2 id="uses">🔑 Two-factor and UPI codes</h2>

`formatOneTimePasswordUri` of [`@sgx4u/crypto-toolkit`](../crypto/README.md) writes the address an authenticator app reads, and `formatUpiLink` of [`@sgx4u/india-toolkit`](../india/README.md) writes a payment link. Pass either text to `formatQrCodeSvg`. A two-factor address holds the secret, so show it only to its owner and do not log it.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/qr-code-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. It runs in browsers, workers and Node.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
