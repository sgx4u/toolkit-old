---
id: tree
type: module
code: [packages/tree/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Tree ⚙️</h1>

<h3 align="center">Builds, edits, sorts, lists, filters, maps, totals and searches trees of plain objects.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **12 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/tree`](../../../project/tree/README.md).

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

1. `buildTree` makes a [forest](../../../glossary.md#tree-words) from items that name a parent. An item whose parent is missing is a root, and no item is dropped, also when parents form a cycle. A number id and its text match.
2. `buildTreeFromPaths` makes a forest of folders and files from a list of paths.
3. `flattenTree` lists the nodes, a parent before its children, and `listTreeRows` lists the visible rows of a tree view with their depth and place.
4. `insertTreeNode`, `moveTreeNode`, `removeTreeNodes` and `sortTree` give an edited copy.
5. `filterTree` keeps the matches and their ancestors, `mapTree` keeps the shape, and `aggregateTree` computes values from the leaves up.
6. `findTreePath` gives the nodes from the root to the first match.
7. Nothing throws and nothing mutates its input.
8. One entry point, `@sgx4u/tree-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** graphs; dependency order, which is `sortTopologically` of the [`array`](../array/README.md) package; the DOM and syntax trees.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/tree/package.json      name @sgx4u/tree-toolkit, one export ".", scripts
packages/tree/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/tree/src/types/        TreeNodePositionType, the depth, parent and index that callbacks get
packages/tree/src/utils/        the walk, the bottom-up rebuild (fold), placing a node (place), the children reader and the bare-array reader
packages/tree/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/tree/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/tree/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- Every walk keeps its own stack and never recurses, so depth is not limited by the call stack.
- A node of a result is a copy with its own children array. `flattenTree` and `findTreePath` return the input's own nodes.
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
- Manual: the chapters of [`project/tree`](../../../project/tree/README.md) that describe this module
