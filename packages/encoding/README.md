<div align="center">
<h1 align="center">⚙️ @sgx4u/encoding-toolkit ⚙️</h1>

<h3 align="center">Encodes and decodes Base64, URL-safe Base64, hex and Punycode, with full Unicode support.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/encoding-toolkit` is 8 functions that write text in another alphabet and read it back: Base64, URL-safe Base64, hex and Punycode. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/encoding-toolkit       # pnpm
npm install @sgx4u/encoding-toolkit    # npm
yarn add @sgx4u/encoding-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    decodeBase64,
    encodeBase64,
    encodeBase64Url,
    encodeHex,
    toPunycode,
} from "@sgx4u/encoding-toolkit";

encodeBase64("héllo");
// "aMOpbGxv"

decodeBase64("aMOpbGxv");
// "héllo"

encodeBase64Url("hi?>");
// "aGk_Pg"

encodeHex("hi");
// "6869"

toPunycode("bücher.example");
// "xn--bcher-kva.example"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **Text is UTF-8.** Every character can be encoded, emoji included, where `btoa` throws.
- **No answer is `undefined`.** Text with a wrong character, a wrong length, or bytes that are not UTF-8 gives `undefined`.
- **Encoding is not encryption.** Anyone can read these forms back.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/FUNCTIONS.md) lists all 8 in one table; `pnpm functions` writes it and these lines.

<h3 id="base64">Base64</h3>

Write and read Base64 and its URL-safe form.

- [`encodeBase64`](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/src/encode-base64/encode-base64.ts) — Encodes text as standard Base64.
- [`decodeBase64`](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/src/decode-base64/decode-base64.ts) — Decodes standard Base64 to text.
- [`encodeBase64Url`](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/src/encode-base64-url/encode-base64-url.ts) — Encodes text as URL-safe Base64 without padding.
- [`decodeBase64Url`](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/src/decode-base64-url/decode-base64-url.ts) — Decodes URL-safe Base64 to text.

<h3 id="hex">Hex</h3>

Write and read hexadecimal text.

- [`encodeHex`](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/src/encode-hex/encode-hex.ts) — Encodes text as lowercase hexadecimal.
- [`decodeHex`](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/src/decode-hex/decode-hex.ts) — Decodes hexadecimal text to text.

<h3 id="punycode">Punycode</h3>

Write and read international domain names.

- [`toPunycode`](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/src/to-punycode/to-punycode.ts) — Converts a domain or label to ASCII punycode.
- [`fromPunycode`](https://github.com/sgx4u/toolkit/blob/release/encoding-toolkit/v1/packages/encoding/src/from-punycode/from-punycode.ts) — Converts a punycode domain or label to Unicode.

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
