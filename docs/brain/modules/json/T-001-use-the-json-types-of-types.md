---
id: json/T-001
title: "Use the JSON type of types"
type: task
status: todo
depends_on: [types/T-002]
links:
    - brain/modules/json/README.md
    - brain/modules/types/README.md
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Use the JSON type of types ⚙️</h1>

<h3 align="center">`@sgx4u/json-toolkit` takes its JSON type from `@sgx4u/types-toolkit`, so there is one copy.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/JSON-db2777?style=for-the-badge&labelColor=353535" alt="Module json" />
    <img src="https://img.shields.io/badge/STATUS_-_TODO-6b7280?style=for-the-badge&labelColor=353535" alt="Status: todo" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

`JsonValueType` of `json` is `JsonValue` of `types`, as the [types module rules](../types/README.md#rules) ask: one of two packages with the same type uses the other.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** make `JsonValueType` an alias of `JsonValue`, with `@sgx4u/types-toolkit` as a `workspace:^` dependency, since the published declarations of `json` name it. The public name `JsonValueType` stays.
- **Out:** the wider `JsonValueType` of `chunk`; publishing and a changeset for an unreleased package.

<br />

<h2 id="files">📁 Files</h2>

- `packages/json/**`
- `packages/types/src/json-value/`
- `docs/brain/modules/json/`, `docs/brain/modules/types/` and `pnpm-lock.yaml`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [ ] `JsonValueType` is written once, in `types`, and the type tests of `json` and `types` pass.
- [ ] `turbo boundaries` and `check:package` pass for both packages.
- [ ] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [ ] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [ ] The **Code** and **Rules** of the `json` and `types` module pages, where they change
- [ ] Generated blocks refreshed with `pnpm tasks`

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.

<br />

<h2 id="handoff">🤝 Handoff</h2>

None.
