---
id: email
type: module
code: [packages/email/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Email ⚙️</h1>

<h3 align="center">Reads and writes email addresses and replies, suggests fixes for typos, and spots disposable, free and role addresses.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **8 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/email`](../../../project/email/README.md).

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

1. `getEmailSuggestion` corrects one typing slip in the domain of a large mail provider, and stays silent when the domain can belong to someone else.
2. `normalizeEmail` writes the [mailbox form](../../../glossary.md#email-words) of an address, by the rules of its provider.
3. `isDisposableEmail`, `isFreeEmailProvider` and `isRoleEmail` answer from a list.
4. `parseEmailAddresses` reads the names and addresses of a recipient list or a header and reports what it refuses, and `formatEmailAddress` writes one without letting a name add a header.
5. `extractEmailReply` keeps what the sender of a plain-text mail wrote, and gives the whole text when nothing would be left.
6. Nothing throws and nothing mutates its input.
7. One entry point, `@sgx4u/email-toolkit`, with tree-shakeable named exports that take their options on each call, and one dependency, `@sgx4u/validate-toolkit`, whose `isEmail` decides what an email address is.

**Out of scope:** checking the format, which is `isEmail` of the [`validate`](../validate/README.md) package; DNS lookups; sending mail; reading raw MIME, HTML bodies or encoded words; hiding an address, which is the [`redact`](../redact/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/email/package.json      name @sgx4u/email-toolkit, one export ".", scripts
packages/email/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/email/src/data/         the disposable domains, the free providers, the role names and the provider rules
packages/email/src/utils/        splitting an address and matching a domain with its parents
packages/email/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/email/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/email/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/email/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- [validate/D-004](../validate/README.md#d-004) and [validate/D-005](../validate/README.md#d-005) decide that the tables ship with the package and that a function can answer more than yes or no. They hold here.
- What an address is comes from `isEmail` of `@sgx4u/validate-toolkit`. Do not write a second check.
- `normalizeEmail` changes only an address of a provider whose rule is published. Every other address keeps its whole local part.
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
- Manual: the chapters of [`project/email`](../../../project/email/README.md) that describe this module
