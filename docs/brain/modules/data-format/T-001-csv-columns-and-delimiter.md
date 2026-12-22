---
id: data-format/T-001
title: "Add CSV delimiter and column helpers"
type: task
status: todo
depends_on: []
links:
    - brain/modules/data-format/README.md
    - brain/product.md
branch: null
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add CSV delimiter and column helpers ✅</h1>

<h3 align="center">`@sgx4u/data-format-toolkit` exports 5 more names: parsing, row helpers.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/DATA_FORMAT-db2777?style=for-the-badge&labelColor=353535" alt="Module data-format" />
    <img src="https://img.shields.io/badge/STATUS_-_TODO-6b7280?style=for-the-badge&labelColor=353535" alt="Status: todo" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of [Parsing](./README.md#parsing) and [Row helpers](./README.md#row-helpers), so that they do what the module's [planned exports](./README.md#planned-exports) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Parsing:** `detectDelimiter`
    - **Row helpers:** `getCsvColumns`, `castCsvValues`, `checkCsvHeader`, `renameCsvColumns`
- **Out:** data-format/T-002; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/data-format/**`
- `docs/brain/modules/data-format/` and `docs/project/data-format/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [ ] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees, or **Handoff** says why it was left out.
- [ ] The rules of the [module README](./README.md) for this work hold for the code.
- [ ] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [ ] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [ ] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [ ] The module README: built exports moved from **Planned exports** into the **Goal**, and **Code** and **Rules** where they changed
- [ ] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [ ] The manual in `docs/project/data-format/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.

<br />

<h2 id="handoff">🤝 Handoff</h2>

The [open questions](./README.md#open-questions) each have a default; build on it and say so in the pull request.
