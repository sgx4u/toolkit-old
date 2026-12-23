---
id: yaml
type: module
code: [packages/yaml/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">📄 YAML 📄</h1>

<h3 align="center">Reads YAML 1.2 exactly or refuses it, and writes YAML that old and new readers read the same.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **3 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/yaml`](../../../project/yaml/README.md).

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

Callers read the YAML of config files, workflows, manifests and front matter into plain values, and write values as YAML.

1. `parseYaml` reads one document by the core schema of YAML 1.2, and `parseYamlDocuments` reads several. Each returns `success` with the value, or a reason and a line number.
2. A text is read exactly as YAML 1.2 reads it, or refused. It is never read as something else. A line inside `[]` or `{}` that starts with `]` or `}` is read at the column of the key that holds them too, although YAML 1.2 asks for more indentation.
3. `<<` merges maps only with `hasMergeKeys`.
4. `formatYaml` writes a JSON value that YAML 1.1 and 1.2 readers read back the same.
5. Nothing mutates its input, and nothing throws.
6. One entry point, `@sgx4u/yaml-toolkit`, with tree-shakeable named exports and no runtime dependency.

**Out of scope:** all of YAML (tags outside the core schema, keys written with `?`, keys that are lists or maps), editing a file and keeping its comments, schema validation and TOML.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/yaml/package.json        name @sgx4u/yaml-toolkit, one export ".", scripts
packages/yaml/src/                one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/yaml/src/utils/          the reader: cursor, scalars, anchors and values, anchors and tags before a value, [] and {}, block lists and maps, documents
packages/yaml/src/yaml-test-suite.test.ts   cases of the public YAML test suite, with its licence
packages/yaml/src/input-sweep.test.ts       every export called with awkward values on frozen input
packages/yaml/src/hostile-input.test.ts     long and deeply nested text finishes in time
packages/yaml/FUNCTIONS.md        one row per export: the name linked to its source and the JSDoc summary
packages/yaml/README.md           what it is, install, usage, conventions, what is refused and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- A text is read exactly as YAML 1.2 reads it, or refused. The one allowance: a line inside `[]` or `{}` that starts with `]` or `}` may stand at the column of the key, or of the `- `, that holds the outermost list or map. This holds for the mark of an inner list or map too, and more text may follow the mark. A change that reads more must keep this, checked against the YAML test suite.
- The reader reads in one pass, and a recursion is bounded by the depth limit. Every regular expression on caller text is linear.
- `formatYaml` quotes whenever in doubt: an extra pair of quotes costs nothing, and a plain word read as another type is a fault.
- The package is not published. Until its first release a change carries no changeset.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Is `<<` merged without being asked for?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". No. `<<` is an ordinary key, as YAML 1.2 says, and `hasMergeKeys: true` merges it. A merge nobody asked for would give another value than the text states.
- ✅ **Q-002 — May a closing `]` or `}` stand at the column of its key?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Yes. YAML 1.2 asks for more indentation, but many files are written this way and the meaning is clear. It is the one place where the reader accepts more than YAML 1.2.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                            | Depends on | Status  |
| ----------------------------------------------------------------------------------------------- | ---------- | ------- |
| [yaml/T-001](./T-001-create-the-package.md): Create the yaml package with a reader and a writer | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/yaml`](../../../project/yaml/README.md) that describe this module
