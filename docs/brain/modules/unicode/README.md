---
id: unicode
type: module
code: [packages/unicode/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Unicode ⚙️</h1>

<h3 align="center">Finds, removes and reveals hidden characters, and spots look-alike and mixed-script text.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **9 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/unicode`](../../../project/unicode/README.md).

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

Callers protect a prompt, a user name or a pasted text from characters a reader cannot see or cannot tell apart.

1. `findHiddenCharacters` lists tag characters, invisible format characters, bidi controls, misplaced variation selectors, control characters and blank look-alikes. `hasHiddenCharacters`, `stripHiddenCharacters` and `escapeHiddenCharacters` act on the same list.
2. Ordinary uses are not listed: emoji sequences, variation selectors after an emoji, a symbol or a Chinese character, U+FE00 and U+FE01 after a curly quote or a full-width punctuation mark, joiners in the scripts that need them, a zero width joiner directly after an Arabic letter, a zero width non-joiner between a letter or digit and an Arabic letter, the Mongolian vowel separator between Mongolian letters, direction marks in right-to-left text, and the flags of England, Scotland and Wales. A hidden character never makes its neighbour ordinary, so stripped text has nothing hidden left.
3. `revealHiddenText` returns the text smuggled in tag characters or in variation selectors read as UTF-8 bytes. Variation selectors are read only when two or more stand together.
4. `toConfusableSkeleton` and `areConfusable` compare look-alikes with the data of UTS #39.
5. `getScripts` names the scripts of a text, and `isMixedScript` applies the highly restrictive rule of UTS #39.
6. Nothing throws and nothing mutates its input.
7. One entry point, `@sgx4u/unicode-toolkit`, with tree-shakeable named exports and no runtime dependency.

**Out of scope:** judging whether a text is safe, ideographic variation sequences checked against their database, confusables of right-to-left display order, hidden text written in zero width characters, and Unicode normalization on its own.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/unicode/package.json      name @sgx4u/unicode-toolkit, one export ".", scripts
packages/unicode/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/unicode/src/data/         the confusable prototypes and the script names, each with the Unicode licence notice
packages/unicode/src/types/        the hidden character and its kinds
packages/unicode/src/utils/        writing a text with its found characters swapped
packages/unicode/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/unicode/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/unicode/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/unicode/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- `findHiddenCharacters` is the only scanner; the other hidden-character functions act on its list.
- Character properties come from the runtime's `\p{…}` patterns. Only the confusable prototypes and the script names are data. Each was written from the Unicode 18.0.0 files its comment names, and keeps the licence notice.
- A data string built at module level is marked `/* @__PURE__ */`, so a bundler drops it when unused.
- A pattern that tests the end of a text tests one character without `$`, because V8 misreads some classes of emoji before `$`.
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
- Manual: the chapters of [`project/unicode`](../../../project/unicode/README.md) that describe this module
