---
id: token
type: module
code: [packages/token/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Token ⚙️</h1>

<h3 align="center">Counts the tokens of OpenAI's o200k_base encoding, and estimates a token count from the characters of a text.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **2 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/token`](../../../project/token/README.md).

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

1. `countTokens` counts the exact [tokens](../../../glossary.md#token-words) of the `o200k_base` encoding. The vocabulary is decoded on the first call.
2. `estimateTokenCount` gives each character a part of a token by its kind and the character before it, and rounds the sum up: letters and spaces little, digits, the space before a number, capitals inside a word and symbols more. The costs are fitted to `countTokens`; its test holds the samples. A text never counts fewer than a text it starts or ends with.
3. Nothing mutates its input, and nothing throws, with one exception: `countTokens` throws a `RangeError` for a text that holds a character above U+00FF and an unbroken run of millions of letters or symbols.
4. One entry point, `@sgx4u/token-toolkit`, with tree-shakeable named exports, and no dependencies.

**Out of scope:** token ids and decoding; the tokens a chat format adds around a message; the encodings of other vendors; splitting a text to fit a limit, which is the [`chunk`](../chunk/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/token/package.json      name @sgx4u/token-toolkit, one export ".", scripts
packages/token/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/token/src/data/         the mergeable tokens of o200k_base, imported only by countTokens
packages/token/src/input-sweep.test.ts   the input sweep: every export called with awkward values
packages/token/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/token/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws except `countTokens` as Goal 3 says, and no function mutates its input.
- [chunk/D-006](../chunk/README.md#d-006) decides that there is one vocabulary, `o200k_base`, in its own data file here, and that the estimate is the default of the chunkers.
- The `chunk` package uses `estimateTokenCount` as its default counter. A change to the estimate changes its chunk sizes.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should Goal 3 and the Rule that no function throws name the one exception?** Raised 2026-12-23. `countTokens` throws a `RangeError` when a text holds a character above U+00FF and an unbroken run of millions of letters or symbols, which is too long for the engine's regular expressions. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Yes: Goal 3 and the Rule name it, as the JSDoc, the package README and the manual do.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

No tasks yet.

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/token`](../../../project/token/README.md) that describe this module
