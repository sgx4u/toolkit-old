---
id: array/T-001
title: "Use the NonEmptyArray type of types"
type: task
status: todo
depends_on: [types/T-002]
links:
    - brain/modules/array/README.md
    - brain/modules/types/README.md
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Use the NonEmptyArray type of types ⚙️</h1>

<h3 align="center">`@sgx4u/array-toolkit` takes its non-empty array type from `@sgx4u/types-toolkit`, so there is one copy.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/ARRAY-db2777?style=for-the-badge&labelColor=353535" alt="Module array" />
    <img src="https://img.shields.io/badge/STATUS_-_TODO-6b7280?style=for-the-badge&labelColor=353535" alt="Status: todo" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

`NonEmptyArrayType` of `array` is `NonEmptyArray` of `types`, as the [types module rules](../types/README.md#rules) ask: one of two packages with the same type uses the other.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** make `NonEmptyArrayType` an alias of `NonEmptyArray`, with `@sgx4u/types-toolkit` as a `workspace:^` dependency, since the published declarations of `array` name it. The public name `NonEmptyArrayType` stays. A changeset, since `array` is released.
- **Out:** publishing. `array` can be released with the dependency only once `types` is on npm.

<br />

<h2 id="files">📁 Files</h2>

- `packages/array/**`
- `docs/brain/modules/array/`, `.changeset/` and `pnpm-lock.yaml`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [ ] `NonEmptyArrayType` is written once, in `types`, and the tests of `array` and `types` pass.
- [ ] `turbo boundaries` and `check:package` pass for both packages.
- [ ] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [ ] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [ ] The **Code** and **Rules** of the `array` module page, where they change
- [ ] Generated blocks refreshed with `pnpm tasks`

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.

<br />

<h2 id="handoff">🤝 Handoff</h2>

None.
