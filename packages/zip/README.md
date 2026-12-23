<div align="center">
<h1 align="center">⚙️ @sgx4u/zip-toolkit ⚙️</h1>

<h3 align="center">Writes ZIP archives and reads uploaded ones safely, in browsers, Workers and Node, with no dependencies.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/zip-toolkit/v1/packages/zip/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/zip-toolkit` is two functions for ZIP archives: `createZip` makes one for a "download all" button or a data export, and `readZip` reads an upload without trusting what it says about itself. Both use the compression built into browsers, Workers and Node, so there are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/zip-toolkit       # pnpm
npm install @sgx4u/zip-toolkit    # npm
yarn add @sgx4u/zip-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`). Its types need TypeScript 5.7 or newer.

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { createZip, readZip } from "@sgx4u/zip-toolkit";

const archive = await createZip({
    files: [
        { path: "invoices/2026-01.txt", content: "Total: 40" },
        { path: "photo.jpg", content: photoBlob },
    ],
});
// Uint8Array, ready for new Blob([archive], { type: "application/zip" })

const result = await readZip({
    bytes: new Uint8Array(await upload.arrayBuffer()),
    maximumSize: 50_000_000,
    maximumFiles: 1000,
});
if (result.isValid) {
    result.files; // [{ path, content, modifiedAt }]
} else {
    result.reason; // "damaged", "tooLarge", "unsafePath", ...
}
```

To take one file from a big archive, pass a filter. The other files are not unpacked.

```ts
await readZip({
    bytes,
    maximumSize: 1_000_000,
    maximumFiles: 1,
    filter: (path) => path === "manifest.json",
});
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **All or nothing.** `readZip` gives every file asked for, or a reason and no file.
- **Headers are not trusted.** The bytes that come out are counted, and each file is checked against its size and checksum.
- **Paths are relative.** `..`, `.`, a leading slash and a drive letter are refused, both ways. `readZip` first reads `\` as `/` and drops a leading `./`, so archives from Windows PowerShell and `tar` open; `createZip` refuses both.
- **One path, one thing.** A path cannot be used twice, or be a file and also a folder. Paths that differ in case only are accepted, though such files overwrite each other on Windows and macOS.
- **Files only.** Folders are not listed, and a symbolic link is refused.
- **In memory.** The archive and its files are held whole, so it suits archives that fit in memory.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/zip-toolkit/v1/packages/zip/FUNCTIONS.md) lists both in one table; `pnpm functions` writes it and these lines.

- [`createZip`](https://github.com/sgx4u/toolkit/blob/release/zip-toolkit/v1/packages/zip/src/create-zip/create-zip.ts) — Packs files into one ZIP archive, for a "download all" button or an export.
- [`readZip`](https://github.com/sgx4u/toolkit/blob/release/zip-toolkit/v1/packages/zip/src/read-zip/read-zip.ts) — Reads the files of a ZIP archive, such as an upload, and says why when it will not.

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
