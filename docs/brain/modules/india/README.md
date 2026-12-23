---
id: india
type: module
code: [packages/india/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ India ⚙️</h1>

<h3 align="center">Reads Indian identifiers such as PAN, GSTIN, IFSC, CIN and PIN code, works out GST, and writes and reads UPI payment links.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **10 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/india`](../../../project/india/README.md).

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

Callers take an Indian identifier apart, work out GST and use UPI payment links.

1. `parsePan` returns the PAN and the kind of its holder.
2. `parseGstin` returns the state, PAN, entity number and check digit of a regular GSTIN, and verifies the check digit.
3. `parseIfsc` returns the bank and branch codes.
4. `getPinCodeRegion` returns the postal region and circle of a PIN code, and `getPinCodeStates` the states that its first three digits are in.
5. `parseCin` returns the parts of a company's CIN, with no state name when it does not know the two state letters.
6. `getIfscBankName` returns the bank name of an IFSC from a dated table.
7. `calculateGst` splits an amount into its taxable value and central, state, union territory or integrated tax, in whole paise.
8. `formatUpiLink` writes a `upi://pay` link and `parseUpiLink` reads one.
9. A value that is not valid gives `undefined`, or an empty list from `getPinCodeStates`. Nothing throws.
10. One entry point, `@sgx4u/india-toolkit`, with tree-shakeable named exports and no dependency.

**Out of scope:** yes or no checks, which are the [`validate`](../validate/README.md) package's; phone numbers, which are the [`phone`](../phone/README.md) package's; masking, which is the [`redact`](../redact/README.md) package's; asking a registry whether a number exists; GST cess, rounding to whole rupees and the rules for finding the place of supply; signing or verifying a UPI link; the GSTINs of tax deductors, e-commerce collectors and other registrations without `Z` in place 14.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/india/package.json      name @sgx4u/india-toolkit, one export ".", scripts
packages/india/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/india/src/data/         GST state codes, CIN state letters, PIN prefix states and IFSC bank names, each with its sources and the date checked
packages/india/src/utils/        readers of a PIN code and a UPI ID that two functions use
packages/india/src/input-sweep.test.ts     the input sweep: every export called with awkward values
packages/india/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/india/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/india/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- A state code or a postal circle comes from the official list named beside its table, with the date checked.
- Every regular expression on caller text is linear.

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
- Manual: the chapters of [`project/india`](../../../project/india/README.md) that describe this module
