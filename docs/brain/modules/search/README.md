---
id: search
type: module
code: [packages/search/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Search ⚙️</h1>

<h3 align="center">Searches lists of text and objects: typo-tolerant search, query filters, quote finding, fuzzy matches, BM25 ranking and rank fusion.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **10 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/search`](../../../project/search/README.md).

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

1. `searchItems` searches fields of objects for the words of a query, with word starts and typos, and gives ranges to highlight. `findQuote` finds a quoted passage in its source, as whole words, without case and with any white space or quote marks.
2. `findClosestMatch` and `findClosestMatches` order candidates by edit similarity, for "did you mean". `findFuzzyMatches` gives the [fuzzy matches](../../../glossary.md#search-words) of a command palette, with ranges to highlight.
3. `rankTexts` ranks texts with Okapi BM25.
4. `fuseRankings` joins ranked lists by [reciprocal rank fusion](../../../glossary.md#search-words), such as a keyword ranking and an embedding ranking. `getCosineSimilarity` compares two embeddings.
5. `parseSearchQuery` reads words, phrases, exclusions and fields, and `matchesSearchQuery` applies them to an item.
6. Nothing mutates its input. A wrong argument that would give a wrong answer throws a `RangeError`, as the JSDoc of the function says.
7. One entry point, `@sgx4u/search-toolkit`, with tree-shakeable named exports that take their options on each call, and one dependency, `@sgx4u/string-toolkit`, which measures how close two texts are and splits words.

**Out of scope:** an index kept between calls; storage; making embeddings; the text distances themselves and highlighting, which are the [`string`](../string/README.md) package's; ranking the chunks of a prompt, which is the [`chunk`](../chunk/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/search/package.json      name @sgx4u/search-toolkit, one export ".", scripts
packages/search/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/search/src/types/        ClosestMatchType and SearchFieldValueType, the types two functions share
packages/search/src/utils/        scoreCandidates for the closest-match functions; the words of a text and its case folding, the invisible characters no comparison reads, and every place of one text in another
packages/search/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/search/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/search/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/search/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, and no function mutates its input. `fuseRankings` throws a `RangeError` when `constant` is negative or not finite. No other function throws.
- Edit similarity is `getSimilarity` of `@sgx4u/string-toolkit`. Do not write a second distance here.
- `rankTexts` uses `k1` 1.2, `b` 0.75 and the non-negative IDF, and splits words as `countWords` does.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return or the function's own `RangeError`.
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
- Manual: the chapters of [`project/search`](../../../project/search/README.md) that describe this module
