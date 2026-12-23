---
id: markdown
type: module
code: [packages/markdown/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Markdown ⚙️</h1>

<h3 align="center">Reads headings, sections, links, tables, code blocks and front matter from Markdown, changes its links, strips it to plain text, closes a cut-off reply, writes code blocks, tables and escaped text, and converts HTML to Markdown.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **13 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/markdown`](../../../project/markdown/README.md).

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

Callers read the parts of a Markdown document, change its links, turn it into plain text, show a reply while it streams, write code, text and tables that Markdown shows as meant, and convert HTML to Markdown.

1. `extractHeadings` returns the headings with the [anchor](../../../glossary.md#markdown-words) GitHub gives each. `extractMarkdownLinks` returns the links and images in document order. `extractCodeBlocks` returns the fenced code blocks, also from a model reply that was cut off. `extractMarkdownTables` returns the tables in the shape `formatMarkdownTable` takes, and `splitMarkdownSections` cuts the document at its headings so that the pieces joined give it back.
2. `splitFrontMatter` separates the YAML or TOML [front matter](../../../glossary.md#markdown-words) from the body and does not parse it.
3. `stripMarkdown` returns the plain text without front matter, for a preview or a search index. `replaceMarkdownLinks` rewrites only the addresses of links and images, and `closePartialMarkdown` closes what a cut-off reply leaves open.
4. `escapeMarkdown` escapes text so CommonMark shows it literally, `formatMarkdownTable` writes a GitHub table whose source lines up, and `formatCodeBlock` writes a fence that the code cannot close.
5. `htmlToMarkdown` converts HTML for reading, a prompt or a search index. It escapes only what would read as Markdown and drops script and data addresses.
6. The functions follow CommonMark and GitHub's additions. Where one of them leaves something out, its JSDoc says so.
7. Nothing throws and nothing mutates its input. Every document has an answer. An error from the `replace` function of `replaceMarkdownLinks` is passed on.
8. One entry point, `@sgx4u/markdown-toolkit`, with tree-shakeable named exports. Its dependencies are the [`string`](../string/README.md) and [`html`](../html/README.md) packages.

**Out of scope:** rendering Markdown to HTML, a Markdown syntax tree, and making HTML safe, which is the [`html`](../html/README.md) package's; parsing the front matter; a token budget, and cutting Markdown to a token limit, which is the [`chunk`](../chunk/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/markdown/package.json      name @sgx4u/markdown-toolkit, one export ".", scripts
packages/markdown/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/markdown/src/utils/        the block rules functions share (front matter, rules, link definitions, tabs), GitHub heading anchors, the block reader that headings, sections, links, code blocks, tables and plain text share, the link scanner with the place of each address, the reader of a link target, and lines that keep their break
packages/markdown/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/markdown/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/markdown/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/markdown/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- HTML is parsed with `parseHtml` and character references are decoded with `unescapeHtmlEntities`, both of `@sgx4u/html-toolkit`. Lines are split with `splitLines` and cells are measured with `getDisplayWidth`, both of `@sgx4u/string-toolkit`. Do not copy them here.
- The block rules two or more functions need are in `utils/markdown-block.util.ts`, so front matter and a link definition are read the same way everywhere.
- A choice between two readings of a document follows CommonMark first and GitHub second.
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
- Manual: the chapters of [`project/markdown`](../../../project/markdown/README.md) that describe this module
