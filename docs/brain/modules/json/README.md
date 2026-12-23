---
id: json
type: module
code: [packages/json/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ JSON ⚙️</h1>

<h3 align="center">Repairs and parses JSON from language models and streams, keeps types through it, and queries, patches and hashes it.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **25 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/json`](../../../project/json/README.md).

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

Callers get usable JSON out of a language model or a stream, and work with JSON data without a throw.

1. `extractJson`, `repairJson` and `parseLlmJson` take the JSON out of a reply and repair the ordinary mistakes, and never answer with a part of a value that clearly started as JSON and cannot be read. `parseLlmJson` checks it with an optional Standard Schema and returns `success` with a value or a reason, and `complete: false` for a reply that was cut off.
2. `parsePartialJson` and `createJsonStream` read JSON that is still arriving. `parseNdjsonStream` reads JSON Lines, and `parseJsonArrayStream` yields the items of an array one at a time.
3. `parseJson`, `stringifyJson`, `isJsonValue`, `canonicalizeJson` (RFC 8785) and `hashJson` parse, write, check and hash. `findJsonError` says where text stops being JSON, `toJsonValue` copies any value into JSON data, and `serializeTypedJson` and `parseTypedJson` keep types such as `Date` and `Map`.
4. The pointer functions follow RFC 6901, the patch functions RFC 6902 and the merge patch functions RFC 7396. `queryJson` follows RFC 9535 without `match` and `search`, so a query takes no regular expression.
5. Nothing mutates its input, and nothing throws except a failing source of `parseNdjsonStream` or `parseJsonArrayStream`.
6. One entry point, `@sgx4u/json-toolkit`, with tree-shakeable named exports and no runtime dependency.

**Out of scope:** schema validation of its own, JSON Schema, JSON5 or YAML as formats, the shortest possible patch, and general object helpers, which are the [`object`](../object/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/json/package.json      name @sgx4u/json-toolkit, one export ".", scripts
packages/json/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/json/src/utils/        the tolerant reader, fenced blocks, the value of a model reply, JSON comparison, pointer steps, the brackets of prose, the skip over a broken value, sorted writing, the strict check of JSON text and the chunks of a stream
packages/json/src/constants/    the depth limit and the format of typed JSON
packages/json/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/json/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/json/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/json/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, and no function mutates its input.
- One tolerant reader, `utils/json-reader.util.ts`, serves extraction, repair, partial parsing and the stream. Do not add a second parser.
- The reader reads each character once, so a stream stays linear.
- A `__proto__` key is dropped and never assigned.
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

| Task                                                                             | Depends on  | Status   |
| -------------------------------------------------------------------------------- | ----------- | -------- |
| [json/T-001](./T-001-use-the-json-types-of-types.md): Use the JSON type of types | types/T-002 | 🟢 ready |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/json`](../../../project/json/README.md) that describe this module
