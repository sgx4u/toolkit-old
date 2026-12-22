---
id: url/T-003
title: "Add normalizing and path patterns"
type: task
status: todo
depends_on: [url/T-001]
links:
    - brain/modules/url/README.md
    - brain/product.md
branch: null
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add normalizing and path patterns ✅</h1>

<h3 align="center">`@sgx4u/url-toolkit` exports 6 more names: normalizing and patterns.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/URL-db2777?style=for-the-badge&labelColor=353535" alt="Module url" />
    <img src="https://img.shields.io/badge/STATUS_-_TODO-6b7280?style=for-the-badge&labelColor=353535" alt="Status: todo" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of [Normalizing and patterns](./README.md#normalizing-and-patterns), so that they do what the module's [planned exports](./README.md#planned-exports) and its [Goal](./README.md#goal) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Normalizing and patterns:** `normalizeUrl`, `areUrlsEqual`, `parsePathPattern`, `matchPathPattern`, `formatPathPattern`, `rankPathPatterns`
- **Out:** url/T-001, url/T-002, url/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/url/**`
- `docs/brain/modules/url/` and `docs/project/url/`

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
- [ ] The manual in `docs/project/url/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.

<br />

<h2 id="handoff">🤝 Handoff</h2>

[url/D-001](./README.md#d-001) is `proposed`. Do not create the branch until the Owner has accepted it.
