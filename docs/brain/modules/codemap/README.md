---
id: codemap
type: module
code: [packages/codemap/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Codemap ⚙️</h1>

<h3 align="center">Turns a TypeScript repository into a drill-down code map, checks its agent-written notes and its docs in CI, and draws it as one HTML file.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **A command line tool with 2 exports, version 1.0.0, not published.** The package's own README describes every command and config key; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/codemap`](../../../project/codemap/README.md).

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

A repository keeps a map of its TypeScript code that stays true, because CI fails when the code changes and the notes do not.

1. `codemap update` reads the sources into facts, never code, and adds empty notes for the nodes that need one. Agents or people write the notes; the tool calls no language model.
2. `codemap ack` marks notes as reviewed, and `codemap check` reports missing, stale, orphaned and badly written ones.
3. `codemap build` draws the map as `graph.json` and one HTML page that opens from disk and makes no network request.
4. `codemap tasks` and `codemap docs-check` write and check a docs folder of the module layout.
5. `codemap init` writes the config and the two scripts.
6. `codemap show` prints one file or declaration with its note and its uses, and `codemap impact` lists what depends on files or declarations. Both read the code as it is and write nothing.
7. One entry point, `@sgx4u/codemap-toolkit`, exports `runCli` and `loadConfig`.

**Out of scope:** languages other than TypeScript and JavaScript, the Next.js Pages Router, and writing prose.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/codemap/package.json   name @sgx4u/codemap-toolkit, bin codemap, one export "."
packages/codemap/src/cli/       runCli, the command registry and one folder per command
packages/codemap/src/config/    the config schema and loadConfig
packages/codemap/src/extract/   TypeScript sources to facts, with NestJS, Next.js and React kinds
packages/codemap/src/facts/     facts files on disk
packages/codemap/src/notes/     reading, stubbing, stamping and classifying notes
packages/codemap/src/check/     the findings of `codemap check`
packages/codemap/src/graph/     facts and notes to the map and its positions
packages/codemap/src/viewer/    the script of the map's page; viewer-html/ puts it in the page
packages/codemap/src/docs/      the docs checks and generated blocks
packages/codemap/src/query/     who uses whom, for `show` and `impact`
packages/codemap/src/init/      package detection, the config and the scripts
packages/codemap/schema/        the JSON Schema of the config, written by the build
packages/codemap/src/utils/     helpers that two or more folders use
packages/codemap/src/constants/ schema versions, file names, paths and labels
packages/codemap/test/          fixtures and test helpers; e2e/ holds the browser tests
```

Schema versions, file names and paths stay in `constants/`, also with one user, because that is where a reader looks for them.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules). This package is a tool, so it differs: the runtime is Node, folders are nested under `src`, commands throw and `runCli` turns the error into a message and exit code `2`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- A command writes only inside the folders the config names, and between the generated markers of a docs page. `init` also writes the config and, when asked, `package.json`.
- Every text that reaches the map's page is escaped, and the page allows no network request.
- Facts and the view hold no source code, no timestamp and no absolute path, so the same input gives the same bytes.
- A line an agent wrote in a notes file is never changed, moved or removed.
- `src/hostile-input.test.ts` runs every command over a few broken project files; each ends with a documented exit code.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should `ack --all-edited` restamp a note whose code changed after it was written?** Raised 2026-12-23. A note that was stamped, then went stale before a commit, still differs from `HEAD`, so comparing with `HEAD` alone would stamp it again although nobody reread it. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: `reviewed` keeps a `text` hash of the note's words, and `ack --all-edited` skips and names a note whose code changed since its review while its words did not. A note without a `text` hash is stamped.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

No tasks yet.

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/codemap`](../../../project/codemap/README.md) that describe this module
