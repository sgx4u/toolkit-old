---
id: qr-code
type: module
code: [packages/qr-code/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ QR code ⚙️</h1>

<h3 align="center">Makes QR codes, as a grid of modules or as an SVG picture.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **2 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/qr-code`](../../../project/qr-code/README.md).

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

1. `createQrCode` makes a [QR code](../../../glossary.md#qr-code-words) of ISO/IEC 18004 for a text, as a grid of modules: the smallest version from 1 to 40 that holds it, one of 4 error correction levels, numeric, alphanumeric or UTF-8 byte mode, and the mask with the lowest penalty.
2. `formatQrCodeSvg` gives that code as SVG text: one path, a margin of 4 modules, chosen colors and an optional title.
3. Text that does not fit gives `undefined`.
4. One entry point, `@sgx4u/qr-code-toolkit`, with tree-shakeable named exports, and no dependencies.

**Out of scope:** reading codes from a picture or a camera; logos and shaped modules; Micro QR and barcodes; mixing modes in one code; ECI and Kanji mode; PNG or canvas output, which a caller draws from `modules`.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/qr-code/package.json          name @sgx4u/qr-code-toolkit, one export ".", scripts
packages/qr-code/src/create-qr-code/   the encoder: modes, tables, Reed–Solomon, drawing and masks
packages/qr-code/src/format-qr-code-svg/   the SVG text of a code
packages/qr-code/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/qr-code/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/qr-code/FUNCTIONS.md          one row per export: the name linked to its source and the JSDoc summary
packages/qr-code/README.md             what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Every code must scan. The tests hold two whole codes as text and a digest of each version and level. A change that moves a digest is checked against a second QR implementation and read with a scanner library before the digest changes.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- A function throws only a `RangeError` for a number outside its range, and no function mutates its input.
- The code uses `TextEncoder`, not `Buffer`, so it runs in a browser and on an edge runtime.
- Some QR readers have faults of their own: `jsqr` 1.4 has a wrong alignment position for version 23. Compare with a second reader before changing the code for one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                         | Depends on | Status  |
| ------------------------------------------------------------ | ---------- | ------- |
| [qr-code/T-001](./T-001-qr-code.md): Add the QR code package | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/qr-code`](../../../project/qr-code/README.md) that describe this module
