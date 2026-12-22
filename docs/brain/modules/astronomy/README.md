---
id: astronomy
type: module
code: [packages/astronomy/]
updated: 2026-12-22
---

<div align="center">
<h1 align="center">⚙️ Astronomy ⚙️</h1>

<h3 align="center">Sunrise, sunset, twilight and the position of the sun for a place, and the phases of the Moon.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **5 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/astronomy`](../../../project/astronomy/README.md).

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

1. `getSunTimes` gives sunrise, sunset, solar noon and [civil twilight](../../../glossary.md#astronomy-words) for a place and a day, with the NOAA approximation.
2. `getSunTimesAtAltitude` gives when the sun passes any altitude on a day, and `getSunPosition` gives its altitude and compass direction at an instant.
3. `getMoonPhase` gives the phase as a fraction of the cycle, a lit share and one of eight names; `getNextMoonPhase` gives the instant of the next principal phase. Both read the moon's place from the largest terms of its orbit.
4. Nothing throws and nothing mutates its input.
5. One entry point, `@sgx4u/astronomy-toolkit`, with tree-shakeable named exports that take their options on each call, and one dependency, `@sgx4u/date-time-toolkit`, which reads dates and time zones.

**Out of scope:** moonrise and moonset; eclipses; positions of planets; the seasons, which are the [`date-time`](../date-time/README.md) package's; prayer times.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/astronomy/package.json      name @sgx4u/astronomy-toolkit, one export ".", scripts
packages/astronomy/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/astronomy/src/constants/    the milliseconds of a day
packages/astronomy/src/types/        the types two or more functions share
packages/astronomy/src/utils/        the sun's and the moon's position, angles and Julian days
packages/astronomy/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/astronomy/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/astronomy/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- The accuracy a function states in its JSDoc is tested against published times. Do not claim more.
- A date input is read by `@sgx4u/date-time-toolkit`, so the rules for a date are the same in both packages.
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
- Manual: the chapters of [`project/astronomy`](../../../project/astronomy/README.md) that describe this module
