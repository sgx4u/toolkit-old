---
id: redact
type: module
code: [packages/redact/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Redact ⚙️</h1>

<h3 align="center">Masks and redacts personal data and secrets in text, objects and URLs, and puts redacted values back.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **12 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/redact`](../../../project/redact/README.md).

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

1. `maskString`, `maskEmail`, `maskCreditCard` and `maskPhoneNumber` hide a value and keep enough for a person to recognise it. How much stays visible is an option.
2. `redactSecrets` replaces API keys, tokens, private keys, URL passwords and `Bearer` or `Basic` values, which have a shape or a place of their own, and leaves ordinary text as it is.
3. `redactText` replaces personal data and secrets with numbered placeholders and returns a vault, a plain record that `restoreText` reads. The same value gets the same placeholder. A phone number without `+` is not looked for in dates, times, versions, IP addresses, decimals, amounts or reference numbers.
4. `createRedactionStream` and `createRestorationStream` do the same for text in chunks, holding back only a bounded tail.
5. `redactObject` copies an object with the values under secret names hidden and every string searched, a form body as a query, and `redactUrl` hides the password and the secret parameters of a URL. What cannot be read is replaced by a marker, never copied.
6. `anonymizeIpAddress` cuts an IP address down to its network.
7. Nothing throws and nothing mutates its input.
8. One entry point, `@sgx4u/redact-toolkit`, with tree-shakeable named exports that take their options on each call, and the dependencies `@sgx4u/string-toolkit`, which splits text into the characters a reader sees, and `@sgx4u/validate-toolkit` and `@sgx4u/phone-toolkit`, which confirm what a search finds.

**Out of scope:** encryption and hashing; finding names and addresses in free text; checking a format, which is the [`validate`](../validate/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/redact/package.json      name @sgx4u/redact-toolkit, one export ".", scripts
packages/redact/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/redact/src/data/         the shapes of the known secrets and where each comes from
packages/redact/src/types/        the types the redaction functions share
packages/redact/src/utils/        toCount, masking, the start of a match, the secret, value and URL finders, the rule for ranges that overlap, secret names, the machine text a phone search skips and the placeholder writer
packages/redact/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/redact/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/redact/src/hostile-shapes.test.ts   every expression finishes inputs made from its own pieces
packages/redact/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/redact/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- A mask never shows more than the options allow, also for a short value.
- A new secret pattern needs a published shape and a test with ordinary text that must stay.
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
- Manual: the chapters of [`project/redact`](../../../project/redact/README.md) that describe this module
