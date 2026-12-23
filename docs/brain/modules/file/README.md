---
id: file
type: module
code: [packages/file/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ File ⚙️</h1>

<h3 align="center">Tells what a file is from its bytes, reads picture sizes, checks accept lists and splits file names.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **Four functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/file`](../../../project/file/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Scope](#scope)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

1. `detectFileType` tells the media type and extension of a file from its content, for common images, documents, archives, audio, video and fonts.
2. `getImageDimensions` reads the width, height and [EXIF orientation](../../../glossary.md#file-words) of PNG, JPEG, GIF, WebP, AVIF, HEIC, BMP, ICO, TIFF and SVG, with the sides as the picture is shown.
3. `matchesFileAccept` judges a file by an [accept list](../../../glossary.md#file-words) as a file input does, and knows the other common names of a type.
4. `splitFileName` parts a name before its last extension.
5. Media types have the names of [`http`](../http/README.md).
6. No reader throws, hangs or allocates much for a cut, empty or hostile file: it gives `undefined`.
7. One entry point, `@sgx4u/file-toolkit`, with tree-shakeable named exports.

**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="scope">📦 Scope</h2>

**In:** what a program needs to judge a file it was given as bytes, a name and a type.

**Out of scope, with the reason:**

- `replaceFileExtension`: one line after `splitFileName`.
- Safe file names and unique names: `toFilename` and `getUniqueName` of [`string`](../string/README.md) do this.
- File sizes as text: `formatBytes` and `parseBytes` of [`number`](../number/README.md) do this.
- Telling binary from text: a search for a zero byte is one expression.
- One call that checks name, type and size limits: a composition, and the messages are the app's.
- Removing photo metadata: image tools do it when they resize.
- Paths in the browser: `node:path` covers servers, bundlers and tools.
- Reading and writing ZIP files, which is the [`zip`](../zip/README.md) package's.
- What is inside an old Office file beyond which program wrote it: a reader of its own.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/file/package.json      name @sgx4u/file-toolkit, one export ".", scripts
packages/file/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/file/src/utils/bytes.util.ts   bounded reading of numbers and text from bytes
packages/file/src/utils/iso-media.util.ts   the type of an ISO media file, by its brands
packages/file/src/utils/picture-header.util.ts   the checks that know a BMP and an ICO file
packages/file/src/input-sweep.test.ts   the input sweep: every export called with awkward values
packages/file/src/hostile-input.test.ts   the readers finish a file of a million bytes made to be slow
packages/file/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/file/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- Every reader checks its bounds. A test cuts each sample at every byte and changes random bytes; a new format adds its sample to it.
- A detected type and its extension are a pair of the table of [`http`](../http/README.md); a test compares them.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<h3 id="d-001">⚖️ D-001 · What the file package answers when it cannot be sure</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** A signature or a few kilobytes do not always name a format, and `toFilename` and `getUniqueName` already treat the last dot as the start of an extension.

**Decision.**

- An unclear ZIP file is `application/zip`. A format with no signature, and an old Office container whose directory names no program, are `undefined`.
- Office files with macros (DOCM, XLSM, PPTM) and XLSB have their own types, told by the names of their parts.
- `splitFileName` keeps the dot on the extension and reads only the last one, as `getUniqueName` does.
- `matchesFileAccept` takes an empty type and `application/octet-stream` as unknown, and reads the type from the name with `getMimeType`, so the package depends on `@sgx4u/http-toolkit`. Other names of a type count as that type, and a `.csv` file sent as `application/vnd.ms-excel` is `text/csv` too.
- `getImageDimensions` reads the orientation of JPEG, PNG, TIFF, AVIF and HEIC, not of WebP. Chrome ([PNG `eXIf` support](https://chromium.googlesource.com/chromium/src/+/694d9d3a5cc2bc5fa8b36a5dd11b55d437555ca6)) and Firefox 141 ([bug 1682759](https://bugzilla.mozilla.org/show_bug.cgi?id=1682759)) apply it to a PNG. WebP keeps EXIF after the picture data ([container specification](https://developers.google.com/speed/webp/docs/riff_container)), where [CSS Images 3](https://www.w3.org/TR/css-images-3/#the-image-orientation) says to ignore it, and Firefox leaves it unapplied for that reason ([bug 1761174](https://bugzilla.mozilla.org/show_bug.cgi?id=1761174), which says Chrome does too).
- A file name alone never overrides a known type, apart from the CSV pair.

**Options.**

- **A dependency on `http` for the table of media types** — chosen. One table, one set of names.
- **A second table in `file`** — rejected: the two would drift apart.
- **`tar.gz` as one extension** — rejected: it would disagree with `string`, and no rule says where a double extension starts.

**Consequences.**

- `@sgx4u/http-toolkit` is published before this package.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                  | Depends on | Status  |
| ------------------------------------------------------------------------------------- | ---------- | ------- |
| [file/T-001](./T-001-create-the-package.md): Create the file package with its readers | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/file`](../../../project/file/README.md) that describe this module
