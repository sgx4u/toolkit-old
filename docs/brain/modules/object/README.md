---
id: object
type: module
code: [packages/object/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Object ⚙️</h1>

<h3 align="center">Reads, writes, merges, compares and reshapes plain objects by key or by path, without changing them.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **50 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/object`](../../../project/object/README.md).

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

Callers reshape plain objects, work with nested data by path, and compare and copy values without writing the recursion themselves.

1. The key functions choose, rename, convert, sort, invert and merge the keys of an object, map its values at one level or every level, and fill defaults.
2. The path functions read, write, remove, search, flatten and mask nested data. One path form is used everywhere: text such as `a.b[0].c`, or a list of segments.
3. `isEqual`, `isShallowEqual` and `isMatch` compare, `matchesCondition` checks an object against a condition written as plain data, which runs no code and takes no regular expression; `cloneDeep` and `freezeDeep` copy and freeze.
4. `diffObjects` lists the changes between two values as `{ path, kind, before?, after? }`, which can be saved as JSON, applied and reverted.
5. `sanitizeObject` removes the keys of parsed, untrusted data that can reach a prototype.
6. Nothing throws and nothing mutates its input, apart from `freezeDeep` freezing it. A condition that is not valid gives `undefined`.
7. One entry point, `@sgx4u/object-toolkit`, with tree-shakeable named exports and no dependencies.

**Out of scope:** JSON text, JSON Patch, merge patch, JSON Pointer and hashing, which are the `json` package's; case conversion of names, which is the [`string`](../string/README.md) package's; schema validation.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/object/package.json      name @sgx4u/object-toolkit, one export ".", scripts
packages/object/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/object/src/utils/        unsafe keys, the path write, removal and read, the walk over nested values, the tracking of loops and compared pairs, and the read of a class instance
packages/object/src/constants/    the depth limit and the array index limit
packages/object/src/types/        the path, change, partial result and keyed copy types
packages/object/src/input-sweep.test.ts     every export called with awkward values on frozen input
packages/object/src/hostile-input.test.ts   long paths, deep data, circular data and interlinked objects finish in time
packages/object/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/object/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and only `freezeDeep` changes the value it is given.
- A write that goes through a path, a merge, an unflatten or a zip skips `__proto__`, decided in `utils/safe-key.util.ts`. Copies of keys use own properties, never plain assignment of a caller's key.
- Recursion over caller data stops at `maxDepth`, and a path write stops at `maxArrayIndex`, both in `constants/limit.constant.ts`.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should the array index limit block changes to items that exist?** Raised 2026-12-23. A path write to an item above `maxArrayIndex` does nothing, so `diffObjects` then `applyObjectPatch` can lose a change in a large array. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". No: the limit applies only when a write would make the array longer. [object/T-001](./T-001-write-to-existing-items.md) builds it and changes the Rule above; until then the code and the JSDoc of the path writers have the limit for every item.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                         | Depends on | Status   |
| -------------------------------------------------------------------------------------------- | ---------- | -------- |
| [object/T-001](./T-001-write-to-existing-items.md): Write to existing items of a large array | —          | 🟢 ready |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/object`](../../../project/object/README.md) that describe this module
