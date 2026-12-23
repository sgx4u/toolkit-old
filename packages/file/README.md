<div align="center">
<h1 align="center">⚙️ @sgx4u/file-toolkit ⚙️</h1>

<h3 align="center">Tells what a file is from its bytes, reads picture sizes, checks accept lists and splits file names.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/file-toolkit/v1/packages/file/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/file-toolkit` is four functions for a file you were given: in an upload, a drop on a page or a folder. It tells what the file is from its content, reads the size of a picture without decoding it, checks the file against an `accept` list and splits its name. Each one is a named export of one entry point. Nothing reads the disk: you pass the bytes.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/file-toolkit       # pnpm
npm install @sgx4u/file-toolkit    # npm
yarn add @sgx4u/file-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    detectFileType,
    getImageDimensions,
    matchesFileAccept,
    splitFileName,
} from "@sgx4u/file-toolkit";

// The first bytes of an upload. `file` is a browser `File`.
const bytes = new Uint8Array(await file.slice(0, 65_536).arrayBuffer());

detectFileType(bytes);
// { mimeType: "image/jpeg", extension: "jpg" }

getImageDimensions(bytes);
// { width: 3024, height: 4032, orientation: 6 }

matchesFileAccept({
    name: file.name,
    mimeType: file.type,
    accept: "image/*,.pdf",
});
// true

splitFileName("holiday.final.JPG");
// { stem: "holiday.final", extension: ".JPG" }
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Bytes in, answer out.** The readers take a `Uint8Array`, which a Node `Buffer` is too. They never read past its end.
- **No answer is `undefined`.** An unknown format, a file cut before the answer and broken bytes give `undefined`. Nothing throws and nothing is changed.
- **Media types have the names of [`@sgx4u/http-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/http#readme)**, so `getMimeType` and `detectFileType` can be compared.
- **A type is not a proof of safety.** A signature says what a file claims to be in its content; the reader that uses it must still check it.
- **Safe names** are made by `toFilename` of [`@sgx4u/string-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/string#readme), and sizes are written by `formatBytes` of [`@sgx4u/number-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/number#readme).

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/file-toolkit/v1/packages/file/FUNCTIONS.md) lists it in one table; `pnpm functions` writes it and these lines.

<h3 id="content">Content</h3>

Read the bytes of a file.

- [`detectFileType`](https://github.com/sgx4u/toolkit/blob/release/file-toolkit/v1/packages/file/src/detect-file-type/detect-file-type.ts) — Tells what a file is from its content, not from its name.
- [`getImageDimensions`](https://github.com/sgx4u/toolkit/blob/release/file-toolkit/v1/packages/file/src/get-image-dimensions/get-image-dimensions.ts) — Reads the width and height of a picture without decoding it.

<h3 id="names-and-lists">Names and lists</h3>

Judge a file by its name and the type that was sent.

- [`matchesFileAccept`](https://github.com/sgx4u/toolkit/blob/release/file-toolkit/v1/packages/file/src/matches-file-accept/matches-file-accept.ts) — Tells whether a file fits an `accept` list, as a file input reads it.
- [`splitFileName`](https://github.com/sgx4u/toolkit/blob/release/file-toolkit/v1/packages/file/src/split-file-name/split-file-name.ts) — Splits a file name before its last extension.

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
