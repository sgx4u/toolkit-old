---
id: xml
type: module
code: [packages/xml/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">📰 XML 📰</h1>

<h3 align="center">Reads XML into a tree, finds elements in it, and writes a tree back as XML.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **3 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/xml`](../../../project/xml/README.md).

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

1. `parseXml` reads a [well-formed](../../../glossary.md#xml-words) XML 1.0 document into a tree with the node shape of [`html`](../html/README.md), or gives `undefined`. No entity declared in a DOCTYPE is expanded or loaded.
2. `findXmlElements` gives every element at a path of names, always as a list.
3. `formatXml` writes a tree as XML that `parseXml` reads back to the same tree, and throws a `RangeError` for what XML 1.0 cannot hold.
4. One entry point, `@sgx4u/xml-toolkit`, with tree-shakeable named exports and no dependencies.

**Out of scope:** reading DTDs; XSD and other schemas; XPath and XSLT; namespace resolution; signatures; streaming; decoding bytes by the declared encoding.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/xml/package.json       name @sgx4u/xml-toolkit, one export ".", scripts
packages/xml/src/               one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/xml/src/utils/         the name, character and xml:space rules reading and writing share
packages/xml/src/constants/     the depth limit
packages/xml/src/input-sweep.test.ts     the input sweep: every export called with awkward values on frozen input
packages/xml/src/hostile-input.test.ts   long and hostile text finishes in time
packages/xml/FUNCTIONS.md       one row per export: the name linked to its source and the JSDoc summary
packages/xml/README.md          what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- A text is read right or gives `undefined`; nothing a DOCTYPE declares is read, expanded or loaded.
- What `formatXml` writes, `parseXml` reads back to the same tree. A change to one is checked against the other.
- Both walk hostile text in linear time. `parseXml` uses no recursion, and `src/hostile-input.test.ts` times it on 100,000 characters.
- Every export has one call in `src/input-sweep.test.ts`, on frozen input.
- A choice about one function is a `@decision` line in that function's JSDoc, not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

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

| Task                                                               | Depends on | Status  |
| ------------------------------------------------------------------ | ---------- | ------- |
| [xml/T-001](./T-001-create-the-package.md): Create the XML package | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/xml`](../../../project/xml/README.md) that describe this module
