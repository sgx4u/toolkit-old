---
id: data-format
type: module
code: [packages/data-format/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Data Format ⚙️</h1>

<h3 align="center">Reads and writes CSV, .env, logfmt and subtitle text.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **16 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/data-format`](../../../project/data-format/README.md).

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

Callers read a plain-text data format into values, change the values, and write them back.

1. `parseCsv` reads CSV by RFC 4180, as rows of fields or, with `header`, as records. `formatCsv` writes both forms, and `escapeCsv` quotes one field.
2. `createCsvParseStream` and `createCsvFormatStream` do the same for a file too large for memory, as web `TransformStream`s. The parse stream gives the rows of `parseCsv` however the text is cut.
3. An import of a file that a person wrote is helped by `detectDelimiter`, `findCsvProblems` (what to fix, with line and row), `matchCsvHeader` (which column is where) and `castCsvValues` (cells as numbers, booleans, `null` and dates, only when asked).
4. `parseDotenv` reads `.env` text the way the `dotenv` package does, and expands `$NAME` only when asked. `formatDotenv` writes a record so that `parseDotenv` reads the same values, and `updateDotenv` changes values and keeps the rest of the file.
5. `parseLogfmt` reads one [logfmt](../../../glossary.md#data-format-words) line and `formatLogfmt` writes one.
6. `parseSubtitles` reads the [cues](../../../glossary.md#data-format-words) of SRT and WebVTT text, and `formatSubtitles` writes either.
7. Every value a reader gives is text, except a bare logfmt key, which is `true`, and the times of a cue.
8. Nothing throws and nothing mutates its input. A value a format cannot hold is left out, as the writer's JSDoc says. `updateDotenv` edits a file in place, so it returns `undefined` when it cannot write a change.
9. One entry point, `@sgx4u/data-format-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** formats with nested values, such as JSON, YAML and TOML, which have their own parsers; reading or writing files; styling and timing changes of subtitles; a schema check of the rows of an import.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/data-format/package.json      name @sgx4u/data-format-toolkit, one export ".", scripts
packages/data-format/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/data-format/src/utils/        readTextArguments, the CSV reader and line writer, and the rules the dotenv and logfmt functions share
packages/data-format/src/types/        the cue type the subtitle pair shares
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
- Every function that reads CSV uses the reader in `utils/csv.util.ts`, so all of them see the same rows however the text is split.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should `parseCsv` turn numbers and booleans into values by itself?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: no; fields stay text, and `castCsvValues` converts them when asked, with a column map to choose per column.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                                          | Depends on | Status  |
| ------------------------------------------------------------------------------------------------------------- | ---------- | ------- |
| [data-format/T-001](./T-001-csv-columns-and-delimiter.md): Add CSV import helpers, dotenv edits and subtitles | —          | ✅ done |
| [data-format/T-002](./T-002-csv-streaming.md): Add CSV streaming                                              | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/data-format`](../../../project/data-format/README.md) that describe this module
