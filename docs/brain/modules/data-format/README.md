---
id: data-format
type: module
code: [packages/data-format/]
updated: 2026-12-22
---

<div align="center">
<h1 align="center">⚙️ Data Format ⚙️</h1>

<h3 align="center">Reads and writes CSV, .env and logfmt text.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **7 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/data-format`](../../../project/data-format/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Planned exports](#planned-exports)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers read a plain-text data format into values, change the values, and write them back.

1. `parseCsv` reads CSV by RFC 4180, as rows of fields or, with `header`, as records. `formatCsv` writes both forms, and `escapeCsv` quotes one field.
2. `parseDotenv` reads `.env` text the way the `dotenv` package does, and expands `$NAME` only when asked. `formatDotenv` writes a record so that `parseDotenv` reads the same values.
3. `parseLogfmt` reads one [logfmt](../../../glossary.md#data-format-words) line and `formatLogfmt` writes one.
4. Every value read is text, except a bare logfmt key, which is `true`.
5. Nothing throws and nothing mutates its input. A value a format cannot hold is left out, as the writer's JSDoc says.
6. One entry point, `@sgx4u/data-format-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** formats with nested values, such as JSON, YAML and TOML, which have their own parsers; reading or writing files; guessing the type of a value.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

8 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

This is CSV work for files that are large or that people wrote by hand. `parseCsv` and `formatCsv` stay as they are.

Rules for this work, beside the [Rules](#rules) of the package:

- The CSV stream and `parseCsv` share one reader, so both give the same rows however the text is split.

<h3 id="parsing">🔹 Parsing</h3>

Built by [T-001](./T-001-csv-columns-and-delimiter.md).

| Export            | What it does                                       |
| ----------------- | -------------------------------------------------- |
| `detectDelimiter` | Returns the delimiter a CSV text most likely uses. |

<h3 id="row-helpers">🔹 Row helpers</h3>

Built by [T-001](./T-001-csv-columns-and-delimiter.md).

| Export             | What it does                                                                  |
| ------------------ | ----------------------------------------------------------------------------- |
| `getCsvColumns`    | Returns the union of keys of a list of objects, in first-seen order.          |
| `castCsvValues`    | Turns string fields into numbers, booleans, `null` and dates by a column map. |
| `checkCsvHeader`   | Reports missing, unknown and duplicate columns against an expected list.      |
| `renameCsvColumns` | Renames columns by a map or a function.                                       |

<h3 id="streaming">🔹 Streaming</h3>

Built by [T-002](./T-002-csv-streaming.md).

| Export                  | What it does                                                          |
| ----------------------- | --------------------------------------------------------------------- |
| `createCsvParseStream`  | A `TransformStream` from text chunks to rows or objects.              |
| `createCsvFormatStream` | A `TransformStream` from rows or objects to CSV text.                 |
| `iterateCsv`            | An async iterator of rows over a stream or an async iterable of text. |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/data-format/package.json      name @sgx4u/data-format-toolkit, one export ".", scripts
packages/data-format/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/data-format/src/utils/        readTextArguments, and the quoting and reading rules the dotenv pair and the logfmt pair share
packages/data-format/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/data-format/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/data-format/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/data-format/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- The dotenv pair shares its rules in `utils/dotenv.util.ts`, and the logfmt pair in `utils/logfmt.util.ts`, so a reader and its writer cannot drift apart. A change to one side has a round-trip test.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Should `parseCsv` turn numbers and booleans into values by itself?** Raised 2026-12-23. Default applied: no; fields stay text, and `castCsvValues` converts by a column map.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                            | Depends on | Status   |
| ----------------------------------------------------------------------------------------------- | ---------- | -------- |
| [data-format/T-001](./T-001-csv-columns-and-delimiter.md): Add CSV delimiter and column helpers | —          | 🟢 ready |
| [data-format/T-002](./T-002-csv-streaming.md): Add CSV streaming                                | —          | 🟢 ready |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/data-format`](../../../project/data-format/README.md) that describe this module
