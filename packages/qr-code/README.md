<div align="center">
<h1 align="center">⚙️ @sgx4u/qr-code-toolkit ⚙️</h1>

<h3 align="center">Makes QR codes, as a grid of modules or as an SVG picture.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/qr-code-toolkit/v1/packages/qr-code/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/qr-code-toolkit` is 2 functions that make a QR code from a text, for two-factor setup, a payment, a ticket or a link to open on a phone. The code is made where your program runs, so the text is never sent to an image service. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/qr-code-toolkit       # pnpm
npm install @sgx4u/qr-code-toolkit    # npm
yarn add @sgx4u/qr-code-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`). Its types need TypeScript 5.7 or newer.

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { createQrCode, formatQrCodeSvg } from "@sgx4u/qr-code-toolkit";

const svg = formatQrCodeSvg({
    text: "https://example.com",
    title: "Open example.com",
});
// '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 33 33" …</svg>'

const code = createQrCode("https://example.com");
// { version: 2, size: 25, errorCorrection: "medium", modules: [[true, …], …] }
```

The SVG has no width or height, so it fills the element that holds it.

The toolkit writes the text of two common codes, and this package draws them: `formatOneTimePasswordUri` of [`@sgx4u/crypto-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/crypto) for an authenticator app, and `formatUpiLink` of [`@sgx4u/india-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/india) for a UPI payment. Pass the text either one returns to `formatQrCodeSvg`.

A canvas or a terminal is drawn from `modules`. Keep 4 light modules around the code:

```ts
import { createQrCode } from "@sgx4u/qr-code-toolkit";

const code = createQrCode("HELLO")!;
const text = code.modules
    .map((row) => row.map((isDark) => (isDark ? "██" : "  ")).join(""))
    .join("\n");
```

A terminal with a dark background shows these colors the other way around, which not every scanner reads.

<br />

<h2 id="conventions">📏 Conventions</h2>

- **The smallest code.** The smallest version that holds the text is picked, from 1 (21 modules a side) to 40 (177).
- **One form for the whole text.** Digits, or digits with capital letters, spaces and a few signs, take less space. Anything else is stored as UTF-8 bytes, so lowercase links and every language work.
- **Too long is `undefined`.** The most a code holds is 2,953 bytes, or 7,089 digits, at the level `"low"`.
- **A wrong number is an error.** A `margin` or `minimumVersion` outside its range throws a `RangeError`.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/qr-code-toolkit/v1/packages/qr-code/FUNCTIONS.md) lists both in one table; `pnpm functions` writes it and these lines.

- [`createQrCode`](https://github.com/sgx4u/toolkit/blob/release/qr-code-toolkit/v1/packages/qr-code/src/create-qr-code/create-qr-code.ts) — Makes a QR code for a text, as a grid of dark and light modules.
- [`formatQrCodeSvg`](https://github.com/sgx4u/toolkit/blob/release/qr-code-toolkit/v1/packages/qr-code/src/format-qr-code-svg/format-qr-code-svg.ts) — Makes a QR code for a text, as the text of an SVG picture.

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
