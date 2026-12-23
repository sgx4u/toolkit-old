---
id: phone
type: module
code: [packages/phone/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Phone ⚙️</h1>

<h3 align="center">Checks, splits, formats and finds phone numbers of 245 countries and regions.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **6 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/phone`](../../../project/phone/README.md).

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

1. `isPhoneNumber` checks a number against the numbering plan of a country, with the trunk prefix, common punctuation, pasted spaces and dashes, full-width characters and the digits of other scripts. The answers match libphonenumber's `isValidNumber`.
2. `formatPhoneNumber` writes a number that `isPhoneNumber` accepts in [E.164](../../../glossary.md#phone-words), international or national form.
3. `parsePhoneNumber` gives the country, calling code, national number and line type of a number that `isPhoneNumber` accepts.
4. `formatPartialPhoneNumber` groups a number while it is being typed and keeps every digit.
5. `findPhoneNumbers` finds the numbers in a text; each is one `isPhoneNumber` accepts.
6. `listPhoneNumberCountries` lists the countries the package knows.
7. Nothing throws and nothing mutates its input.
8. One entry point, `@sgx4u/phone-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** extensions; the carrier or the place of a number; the shape of E.164 alone, which is `isE164` of the [`validate`](../validate/README.md) package; hiding a number, which is the [`redact`](../redact/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/phone/package.json      name @sgx4u/phone-toolkit, one export ".", scripts
packages/phone/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/phone/src/data/         the numbering plans, line types and format rules, made from libphonenumber (Apache-2.0)
packages/phone/src/utils/        reading phone characters and a number against a plan, and the shared format helpers
packages/phone/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/phone/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/phone/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/phone/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- [validate/D-004](../validate/README.md#d-004) and [validate/D-005](../validate/README.md#d-005) decide that the tables ship with the package and that a check can have a writer beside it. They hold here.
- `formatPhoneNumber` accepts exactly what `isPhoneNumber` accepts.
- What only some functions need has its own data module, so that `isPhoneNumber` does not carry it.
- The data modules are made from one version of the source, which each file header names.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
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
- Manual: the chapters of [`project/phone`](../../../project/phone/README.md) that describe this module
