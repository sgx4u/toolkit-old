---
id: color/T-002
title: "Add adjusting and mixing"
type: task
status: todo
depends_on: []
links:
    - brain/modules/color/README.md
    - brain/product.md
branch: null
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add adjusting and mixing ✅</h1>

<h3 align="center">`@sgx4u/color-toolkit` exports 9 more names: adjusting and mixing.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--002-0d9488?style=for-the-badge&labelColor=353535" alt="T-002" />
    <img src="https://img.shields.io/badge/COLOR-db2777?style=for-the-badge&labelColor=353535" alt="Module color" />
    <img src="https://img.shields.io/badge/STATUS_-_TODO-6b7280?style=for-the-badge&labelColor=353535" alt="Status: todo" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of [Adjusting and mixing](./README.md#adjusting-and-mixing), so that they do what the module's [planned exports](./README.md#planned-exports) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Adjusting and mixing:** `lighten`, `darken`, `saturate`, `desaturate`, `rotateHue`, `setColorChannel`, `invertColor`, `toGrayscale`, `mixColors`
- **Out:** color/T-001, color/T-003, color/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/color/**`
- `docs/brain/modules/color/` and `docs/project/color/`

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
- [ ] The manual in `docs/project/color/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.

<br />

<h2 id="handoff">🤝 Handoff</h2>

[color/D-001](./README.md#d-001) is `proposed`. Do not create the branch until the Owner has accepted it.
