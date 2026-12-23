---
id: diff
type: module
code: [packages/diff/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Diff ⚙️</h1>

<h3 align="center">Compares two texts by line, word or character, lists the rows of a diff view, and writes, reads, applies and reverts unified diffs.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **6 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/diff`](../../../project/diff/README.md).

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

Callers find what changed between two texts, show it or store it as a patch, and apply that patch later or take it back.

1. `diffText` returns the equal, inserted and deleted parts in order, by word, by line or by [grapheme](../../../glossary.md#string-words). The parts join back to both texts.
2. The edit is the shortest one up to 3,000 inserted and deleted tokens. Above that, everything between the shared start and the shared end is one delete and one insert, so the call always has an answer and stays fast.
3. `formatUnifiedDiff` writes a [unified diff](../../../glossary.md#diff-words) as git does, and `parseUnifiedDiff` reads one, including `git diff` output.
4. `applyUnifiedDiff` applies one file's hunks, also a patch of hunks only, and searches near the stated line when the text has moved. A hunk ends once both sides have at least the lines its header states. One short by the same number on both sides, at most 1,000, with an added or removed line, no `\ No newline at end of file` marker and only blank lines before the next section or the end, is read as having lost empty context lines, which the text must hold. A hunk that does not fit or cannot be read completely gives `applied: false` with its index, so a patch is never applied in part.
5. `revertUnifiedDiff` takes a patch back out of the patched text, with the same answers.
6. `getDiffRows` lists the rows of a side by side or inline view, with line numbers and the changed words of replaced lines.
7. Nothing throws and nothing mutates its input.
8. One entry point, `@sgx4u/diff-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** comparing lists or objects ([`array`](../array/README.md) compares lists); merging three versions of a text; reading or writing files; scores of how close two texts are, which are the [`string`](../string/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/diff/package.json      name @sgx4u/diff-toolkit, one export ".", scripts
packages/diff/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/diff/src/utils/        diffTokens, the shortest edit of two token lists; readUnifiedDiff; applyPatch; splitSegments; toCount
packages/diff/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/diff/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/diff/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/diff/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- Every comparison goes through `diffTokens` in `utils/diff.util.ts`, so its bound of 3,000 edits holds in `diffText`, `formatUnifiedDiff` and `getDiffRows`.
- `diffText` splits words and graphemes with the English rules of `Intl.Segmenter`, so the result does not depend on the machine.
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
- Manual: the chapters of [`project/diff`](../../../project/diff/README.md) that describe this module
