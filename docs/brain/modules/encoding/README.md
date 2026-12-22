---
id: encoding
type: module
code: [packages/encoding/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Encoding ⚙️</h1>

<h3 align="center">Encodes and decodes Base64, URL-safe Base64, Base32, hex and Punycode, for text and bytes.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **13 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/encoding`](../../../project/encoding/README.md).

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

1. `encodeBase64`, `encodeBase64Url`, `encodeBase32` and `encodeHex` write bytes (a `Uint8Array` or an `ArrayBuffer`), or any text as UTF-8 bytes, in that alphabet.
2. `decodeBase64`, `decodeBase64Url` and `decodeHex` read text back; `decodeBase64ToBytes`, `decodeBase64UrlToBytes`, `decodeBase32ToBytes` and `decodeHexToBytes` read bytes. A decoder gives `undefined` for text that is not in its form.
3. `toPunycode` and `fromPunycode` convert a domain or a label between Unicode and [Punycode](../../../glossary.md#encoding-words), DNS names with `_`, a leading `*.` or a final dot included.
4. Nothing throws and nothing mutates its input.
5. One entry point, `@sgx4u/encoding-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** reading and writing files; streams; Base62 and Base58; encryption and hashing; percent-encoding, which `encodeURIComponent` does; checking that a text is Base64 or hex, which is the [`validate`](../validate/README.md) package's; HTML references, which are the [`html`](../html/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/encoding/package.json      name @sgx4u/encoding-toolkit, one export ".", scripts
packages/encoding/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/encoding/src/utils/        the byte and Base64 helpers the pairs share
packages/encoding/src/constants/    the Base32 alphabet
packages/encoding/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/encoding/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/encoding/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/encoding/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- The code uses `TextEncoder` and `TextDecoder`, not `Buffer`, so it runs in a browser and on an edge runtime.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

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

No tasks yet.

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/encoding`](../../../project/encoding/README.md) that describe this module
