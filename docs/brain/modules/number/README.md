---
id: number
type: module
code: [packages/number/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Number ⚙️</h1>

<h3 align="center">Decimal arithmetic, rounding and interpolation, numbers and arithmetic read from text, ranges, axis ticks, Roman numerals, and a total split by weights.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **52 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/number`](../../../project/number/README.md).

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

1. Decimal arithmetic and rounding: `addPrecise`, `subtractPrecise`, `multiplyPrecise`, `dividePrecise`, `roundNumber`, `roundToIncrement` and the percentage functions work on the decimal text of each number.
2. Ranges, interpolation and integer math: `clamp`, `wrapNumber`, `remapRange`, the `interpolate…` functions, `damp`, `mergeRanges` and `getNiceTicks`, parity, primes, divisors, fractions, angles and `fromBase`.
3. Text: `parseNumber` reads plain decimals, `parseLocaleNumber` reads what `Intl.NumberFormat` writes for a locale, `parsePercent`, `parseCurrency` and `parseBytes` read those, `formatBytes` writes a size, `extractNumbers` lists the numbers in a text, `parseCompactNumber` reads short forms such as `1.2K`, `parseNumberRanges` reads lists such as `1-3, 5` without expanding them, and `evaluateExpression` works out arithmetic without running it as code. Digit groups of the wrong size are refused.
4. `toRomanNumeral` and `fromRomanNumeral` convert the standard form, from 1 to 3999.
5. `allocateByWeights` splits an integer by weights with the [largest-remainder](../../../glossary.md#number-words) method, so the parts add up to the total exactly.
6. Nothing mutates its input. No answer means `undefined` or `false`; only `allocateByWeights` throws.
7. One entry point, `@sgx4u/number-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** formatting numbers, currencies and percentages, which `Intl.NumberFormat` does (`formatBytes` is here because `Intl` does not pick the unit); averages and other statistics, which are the [`statistics`](../statistics/README.md) package's; random numbers, which are the [`random`](../random/README.md) package's; numbers in words, which are the [`language`](../language/README.md) package's; arbitrary-precision number types: the precise functions take and return ordinary numbers; amounts with a currency, which are the [`money`](../money/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/number/package.json      name @sgx4u/number-toolkit, one export ".", scripts
packages/number/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/number/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/number/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/number/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/number/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, and no function mutates its input. `allocateByWeights` throws a `RangeError` for a total that is not a safe integer, and for weights that are negative or cannot share the total. No other function throws.
- `allocateByWeights` computes its shares from the exact IEEE values of the weights. Do not replace this with floating-point division.
- Decimal work goes through `utils/decimal.util.ts`, and rounding modes through `utils/rounding.util.ts`. Locale signs are read in `utils/locale-number.util.ts`, compact suffixes in `utils/compact-number.util.ts` and `constants/compact-suffixes.constant.ts`.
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
- Manual: the chapters of [`project/number`](../../../project/number/README.md) that describe this module
