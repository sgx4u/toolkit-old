---
id: error/T-003
title: "Add error serializing and error classes"
type: task
status: done
depends_on: [error/T-001]
links:
    - brain/modules/error/README.md
    - brain/product.md
branch: feat/error-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add error serializing and error classes ✅</h1>

<h3 align="center">`@sgx4u/error-toolkit` serializes errors and makes error classes.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/ERROR-db2777?style=for-the-badge&labelColor=353535" alt="Module error" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports for serializing and error classes, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Serializing:** `serializeError`, `deserializeError`, `formatError`, `isSerializedError`
    - **Error classes:** `createErrorClass`, `isErrorOfClass`, `NotImplementedError`, `UnreachableError`
- **Out:** error/T-001, error/T-002; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/error/**`
- `docs/brain/modules/error/` and `docs/project/error/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees, or **Handoff** says why it was left out.
- [✔] The rules of the [module README](./README.md) for this work hold for the code.
- [✔] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README: built exports described in the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/error/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `serializeError`, `deserializeError`, `formatError` and `createErrorClass`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out:

- `isSerializedError`: `deserializeError` answers `undefined` for other data.
- `isErrorOfClass`: the `is` guard of `createErrorClass` does it.
- `NotImplementedError`: one `throw new Error("Not implemented")`.
- `UnreachableError`: `assertNever` throws an `Error`, and few callers catch it.
