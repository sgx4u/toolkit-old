---
id: unit
type: module
code: [packages/unit/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Unit ⚙️</h1>

<h3 align="center">Converts units of length, area, volume, mass, temperature, speed, pressure, energy, power and fuel use, and splits one measure into several units.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **2 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/unit`](../../../project/unit/README.md).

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

1. `convertUnit` converts a measure between two [units](../../../glossary.md#unit-words) of one kind: length, area, volume, mass, temperature, speed, pressure, energy, power or fuel use. It uses exact factors and decimal arithmetic, and does not round.
2. `splitUnit` writes one measure in several units of one kind, largest first, such as feet and inches. It rounds the smallest unit first, so the rounding carries, and keeps one sign over all parts. Each larger unit must be a whole number, 2 or more, of the next smaller one, or the answer is `undefined`, because the parts could not add up.
3. A unit name is the identifier `Intl.NumberFormat` uses where it has one, and a name in the same style otherwise, so a result in a unit `Intl` knows can go straight into it.
4. Two kinds of measure are refused by the types. A value or a call with no answer gives `undefined`; nothing throws and nothing mutates its input.
5. One entry point, `@sgx4u/unit-toolkit`, with tree-shakeable named exports. The one runtime dependency is [`number`](../number/README.md), for decimal arithmetic.

**Out of scope:** money; time zones and calendar durations, which are the [`date-time`](../date-time/README.md) package's; data sizes, which `formatBytes` and `parseBytes` of [`number`](../number/README.md) handle; angles, which `toDegrees` and `toRadians` of `number` convert; writing a measure as text, which `Intl.NumberFormat` does; reading one from text; units a caller defines and algebra of units.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/unit/package.json          name @sgx4u/unit-toolkit, one export ".", scripts
packages/unit/src/convert-unit/     convertUnit, its argument type and tests with a published value for every unit
packages/unit/src/split-unit/       splitUnit, its types and tests
packages/unit/src/types/            the unit names, one type for each kind of measure
packages/unit/src/data/             every unit's exact definition
packages/unit/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/unit/FUNCTIONS.md          one row per export: the name linked to its source and the JSDoc summary
packages/unit/README.md             what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument beyond what gives an answer of `undefined`, no function throws, and no function mutates its input.
- A call with no answer gives `undefined`, as the decimal functions of `number` do. This is the answer [toolkit D-005](../../product.md#d-005) allows where a package answers that way.
- A unit's factor is its exact definition, not a rounded table value, and every unit has a published value in `convert-unit.test.ts`.
- A unit `Intl` knows keeps its `Intl` name. `"gallon"` and `"fluid-ounce"` are therefore the US measures; other US volumes end in `-us` and imperial ones in `-imperial`.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                 | Depends on | Status  |
| -------------------------------------------------------------------- | ---------- | ------- |
| [unit/T-001](./T-001-create-the-package.md): Create the unit package | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/unit`](../../../project/unit/README.md) that describe this module
