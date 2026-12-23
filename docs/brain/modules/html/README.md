---
id: html
type: module
code: [packages/html/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ HTML ⚙️</h1>

<h3 align="center">Escapes, parses, searches, cleans, shortens and writes HTML, takes its text and page details, and links the addresses in plain text.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **12 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/html`](../../../project/html/README.md).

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

1. `escapeHtml` writes a text so a browser shows it as text, and `unescapeHtml` reads it back with numeric references.
2. `escapeHtmlEntities` and `unescapeHtmlEntities` do the same with every named [character reference](../../../glossary.md#html-words), at the level `"xml"`, `"html4"` or `"html5"`.
3. `parseHtml` reads any text into a tree of elements, text and comments in linear time, at most 500 levels deep.
4. `sanitizeHtml` keeps only an [allowlist](#rules) of elements, attributes and address schemes. Its output is well formed, cannot run script, and is unchanged when sanitized again.
5. `stripHtml` returns the readable text, with the indentation of `pre` kept.
6. `stringifyHtml` writes a tree back, and `findHtmlElements` finds elements of it by a small set of CSS selectors.
7. `truncateHtml` shortens the visible text and closes every element.
8. `extractHtmlMetadata` reads the title, description, picture and other page details.
9. `linkifyText` writes plain text as escaped HTML with its web and email addresses as links.
10. Nothing throws and nothing mutates its input.
11. One entry point, `@sgx4u/html-toolkit`, with tree-shakeable named exports that take their options on each call, and one dependency, `@sgx4u/string-toolkit`, for finding addresses and splitting graphemes.

**Out of scope:** rendering HTML, the full HTML tree construction, the rest of CSS selectors, linking addresses that have neither a scheme nor `www.`, cleaning CSS, SVG or MathML; Markdown and converting HTML to it, which is the [`markdown`](../markdown/README.md) package's; splitting an HTML page into chunks, which is the [`chunk`](../chunk/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/html/package.json      name @sgx4u/html-toolkit, one export ".", scripts
packages/html/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/html/src/data/         the named references of HTML 5 and HTML 4
packages/html/src/types/        HtmlEntityLevelType
packages/html/src/constants/    the void, raw text, hidden and block elements
packages/html/src/utils/        the reading rules the functions share
packages/html/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/html/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/html/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/html/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- Reading a reference follows the HTML standard, including the names that may leave out the semicolon and the Windows-1252 numbers.
- The five-character pair never imports the table of names.
- `sanitizeHtml` is a security function. It writes from the parsed tree and never copies input, escapes every text and value, and never keeps the forbidden elements, event attributes, `style`, `srcdoc` or script addresses, whatever the caller lists. A bypass is a bug even when the input is contrived.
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
- Manual: the chapters of [`project/html`](../../../project/html/README.md) that describe this module
