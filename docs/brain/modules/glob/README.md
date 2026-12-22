---
id: glob
type: module
code: [packages/glob/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Glob ⚙️</h1>

<h3 align="center">Matches paths against glob patterns, turns a glob into a regular expression, and escapes names.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **3 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/glob`](../../../project/glob/README.md).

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

1. `matchesGlob` checks a path against one [glob](../../../glossary.md#glob-words) or a list of them with `!` exclusions, with `*`, `**`, `?`, classes, braces, number ranges, extended groups and escapes.
2. `globToRegExp` builds a regular expression with the same meaning from one pattern.
3. `escapeGlob` makes a file or folder name match only itself.
4. Nothing throws and nothing mutates its input.
5. One entry point, `@sgx4u/glob-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** reading folders and files; `.gitignore` files, which have rules of their own.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/glob/package.json      name @sgx4u/glob-toolkit, one export ".", scripts
packages/glob/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/glob/src/utils/        brace expansion, pattern reading, case folding and class source, which both share
packages/glob/src/matches-glob/glob-automaton.ts          the automaton `matchesGlob` runs
packages/glob/src/glob-to-reg-exp/write-glob-reg-exp.ts   the regular expression writer of `globToRegExp`
packages/glob/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/glob/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/glob/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/glob/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- `matchesGlob` and `globToRegExp` read a pattern with the same parser, so they agree on every path the expression is built for.
- `matchesGlob` simulates an automaton and never builds a backtracking expression.
- Every regular expression on caller text is linear, `globToRegExp` refuses a pattern whose expression could backtrack badly, and `src/hostile-input.test.ts` times every export on 100,000 characters.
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
- Manual: the chapters of [`project/glob`](../../../project/glob/README.md) that describe this module
