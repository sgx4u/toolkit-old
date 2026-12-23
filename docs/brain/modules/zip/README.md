---
id: zip
type: module
code: [packages/zip/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🗜️ Zip 🗜️</h1>

<h3 align="center">Writes ZIP archives and reads uploaded ones safely.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **2 functions, version 1.0.0, not published.** The package's own README lists them, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/zip`](../../../project/zip/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Apps offer several files as one download and take an archive as an upload, in a browser, a Worker or Node.

1. `createZip` writes files (text, bytes or a `Blob`) into an archive that common tools open, with UTF-8 names, deflating each file or storing it when that is not smaller.
2. `readZip` gives every file asked for, or says why it refuses the archive: `"damaged"`, `"tooLarge"`, `"unsafePath"`, `"encrypted"` or `"unsupported"`. It opens archives from common tools, Windows PowerShell and `tar` among them, and reads the name in a Unicode Path field that matches the stored name.
3. `readZip` can be told to read only some files, and does not unpack the others.
4. One entry point, `@sgx4u/zip-toolkit`, with no dependencies.

**Out of scope:** passwords, ZIP64 (more than 65,535 files or 4 GB), several disks, tar and gzip files, editing an archive in place, streaming an archive that does not fit in memory, empty folders and symbolic links.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/zip/package.json          name @sgx4u/zip-toolkit, one export ".", scripts
packages/zip/src/create-zip/       createZip, its types and tests
packages/zip/src/read-zip/         readZip, its types and tests, with fixtures from other tools
packages/zip/src/utils/            the checksum and the path rule both use
packages/zip/src/input-sweep.test.ts   every export called with awkward values
packages/zip/src/hostile-input.test.ts   readZip finishes large hostile input in time
packages/zip/README.md             what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002). Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- A size in a header is never trusted: unpacking counts the bytes that come out and stops.
- `readZip` never gives part of an archive as if it were whole, and never rejects for bytes it cannot read.
- One path rule, `utils/path.util.ts`, holds for reading and writing. `readZip` reads `\` as `/` and drops a leading `./` before it applies the rule.
- Neither function accepts a path used twice, or a file that is also a folder of another path. Paths that differ in case only are accepted.
- The compression is the runtime's `CompressionStream` and `DecompressionStream` with `"deflate-raw"`; the package has no compression code of its own.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should `readZip` read a backslash as `/`?** Windows PowerShell 5.1's `Compress-Archive` and old .NET Framework tools write it for files in folders. Raised by `zip/T-001` on 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Yes: `\` is read as `/` and a leading `./`, as `tar` writes it, is dropped, both before the path is checked.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                               | Depends on | Status  |
| ------------------------------------------------------------------ | ---------- | ------- |
| [zip/T-001](./T-001-create-the-package.md): Create the zip package | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/zip`](../../../project/zip/README.md) that describe this module
