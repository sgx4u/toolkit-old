---
id: version
type: module
code: [packages/version/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🔖 Version 🔖</h1>

<h3 align="center">Reads and compares versions, tests them against npm ranges and makes the next one.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **Seven functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/version`](../../../project/version/README.md).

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

Callers read [versions](../../../glossary.md#version-words), order them and test them against ranges without writing the pre-release rules themselves.

1. `parseVersion` reads a SemVer 2.0.0 version into its parts, with an allowed leading `v`.
2. `compareVersions` orders two versions of one to four numeric parts, and `getVersionDifference` names the highest part in which they differ.
3. `satisfiesVersionRange` tests a version against a [range](../../../glossary.md#version-words) in npm syntax, and `findLatestVersion` picks the highest version of a list, with or without a range.
4. `incrementVersion` makes the next major, minor, patch or pre-release version as the npm package `semver` does.
5. `extractVersion` finds the version in a text and gives it with three parts: the first number with a dot, or else the first number.
6. Text that is not a version is never guessed at. A range that is not one is a `RangeError`, and so is an unknown release type. Nothing mutates its input.
7. One entry point, `@sgx4u/version-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:**

- Calendar versions with leading zeros such as `24.04`, and the version rules of Python or Maven: other rules, few callers.
- `sortVersions`: sorting with `compareVersions` does it.
- `isPrereleaseVersion` and `isStableVersion`: one property of `parseVersion`.
- `doVersionRangesOverlap` and `getMinimumVersion`: work for package managers only.
- `isVersionRange`: a format check, which belongs in [`validate`](../validate/README.md) beside `isSemVer`.
- `formatVersion`: a join of the parts.

**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/version/package.json      name @sgx4u/version-toolkit, one export ".", scripts
packages/version/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/version/src/utils/version.util.ts   the reader of a version and the order of two
packages/version/src/utils/range.util.ts     the reader of a range and the test of a version against it
packages/version/src/input-sweep.test.ts     the input sweep: every export called with awkward values on frozen input
packages/version/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/version/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/version/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no function mutates its input, and no typed argument is checked at run time except `release` of `incrementVersion`, where an unknown one would give a wrong version. Only a bad range, a bad pre-release name and an unknown release type throw.
- The order is that of SemVer 2.0.0 and the range grammar is npm's. Where an answer differs from the `semver` package, the JSDoc says so.
- A range or a version never goes into a regular expression that can backtrack: the text is split, and each part is tested with one anchored character class. `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts a return or a `RangeError`.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<h3 id="d-001">⚖️ version/D-001 · An own reader that follows SemVer and npm, a little wider for app versions</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** Release tools and apps compare versions. Text order is wrong, app stores, browsers and Windows use two or four numbers, and `semver` is the answer people already know.

**Decision.** The package reads versions and ranges itself and has no dependency.

- Comparing, ranges and the latest version take one to four numeric parts, a missing part being 0. `parseVersion` and `incrementVersion` take three.
- A leading `v` or `V` is allowed. Spaces and leading zeros are not.
- Ranges, their pre-release rule and increments answer as `semver` does. A bad range is a `RangeError`, not `false`, and the few other differences are in the JSDoc.
- `getVersionDifference` answers with the four release types of `incrementVersion`, without the `pre` forms of `semver`.

**Options.**

- **An own reader** — chosen: no expression that can be slow on long input, two to four numbers work, and a bad range is an error.
- **A wrapper of `semver`** — rejected: a dependency for every caller, and a thin composition the toolkit does not ship.
- **Strict SemVer only** — rejected: it refuses `17.2` and `120.0.6099.109`.

**Consequences.**

- A change in the npm range grammar has to be followed by hand.
- A range cannot name a fourth number.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                       | Depends on | Status  |
| -------------------------------------------------------------------------- | ---------- | ------- |
| [version/T-001](./T-001-create-the-package.md): Create the version package | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/version`](../../../project/version/README.md) that describe this module
