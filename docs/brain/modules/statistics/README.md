---
id: statistics
type: module
code: [packages/statistics/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Statistics ⚙️</h1>

<h3 align="center">Statistics for lists of numbers: averages, spread, percentiles, histograms, outliers, correlation, regression and chart downsampling.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **22 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/statistics`](../../../project/statistics/README.md).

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

1. Totals and averages: `getSum`, `getProduct`, `getRunningTotals`, `getMean`, `getWeightedMean`, `getGeometricMean`, `getHarmonicMean`, `getMedian` and `getMode`.
2. Spread: `getVariance`, `getStandardDeviation`, `getPercentile`, `getPercentileRank`, `getQuartiles` with the interquartile range, `getZScore`, `binItems` for a histogram, `findOutliers`, `normalizeValues` and `getProportionInterval`, the Wilson score interval.
3. Two values per item: `getCorrelation`, by Pearson or [Spearman](../../../glossary.md#statistics-words), and `getLinearRegression`.
4. Charts: `downsampleSeries`, by [largest triangle three buckets](../../../glossary.md#statistics-words).
5. A list with no answer gives `undefined`, or `[]` from a function that returns a list, except `binItems`, which gives `undefined` for an empty array.
6. Nothing mutates its input. A wrong argument that would give a wrong answer throws a `RangeError`, as the JSDoc of the function says.
7. One entry point, `@sgx4u/statistics-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** the smallest and largest item, counts and ranks, which are the [`array`](../array/README.md) package's; sums of exact decimals; tests of significance; matrices.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/statistics/package.json      name @sgx4u/statistics-toolkit, one export ".", scripts
packages/statistics/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/statistics/src/types/        NumberSourceType, an array of numbers or an array with `by`; NumberSelectorType, a number key or a function; and IterateeType
packages/statistics/src/utils/        the helpers functions share: reading arguments and numbers, paired running means and number checks
packages/statistics/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/statistics/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/statistics/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, and no function mutates its input. `binItems`, `downsampleSeries`, `findOutliers`, `getPercentile`, `getProportionInterval` and `getWeightedMean` throw a `RangeError` for an argument outside its range. No other function throws.
- A function that does arithmetic takes `NumberSourceType` and reads it with `readNumbers`.
- `binItems` builds its edges from whole numbers at the decimal scale of its inputs, so `0.1 * 3` is `0.3`. The aggregates use plain floating point.
- Variance and standard deviation are the sample ones unless `sample: false` is passed.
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
- Manual: the chapters of [`project/statistics`](../../../project/statistics/README.md) that describe this module
