---
id: embedding/T-002
title: "Add nearest-vector search and an index"
type: task
status: done
depends_on: [embedding/T-001]
links:
    - brain/modules/embedding/README.md
    - brain/product.md
branch: feat/embedding-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add nearest-vector search and an index ✅</h1>

<h3 align="center">`@sgx4u/embedding-toolkit` searches vectors and merges results.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--002-0d9488?style=for-the-badge&labelColor=353535" alt="T-002" />
    <img src="https://img.shields.io/badge/EMBEDDING-db2777?style=for-the-badge&labelColor=353535" alt="Module embedding" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of Search and re-ranking, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Search and re-ranking:** `findNearestVectors`, `rankBySimilarity`, `createVectorIndex`, `combineScores`, `deduplicateBySimilarity`
- **Out:** embedding/T-001, embedding/T-003, embedding/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/embedding/**`
- `docs/brain/modules/embedding/` and `docs/project/embedding/`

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
- [✔] The module README: built exports moved from **Planned exports** into the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/embedding/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `findNearestVectors`, `createVectorIndex`, `combineScores` and `deduplicateBySimilarity`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out: `rankBySimilarity`, which is `findNearestVectors` without `count`.

`combineScores` scales each list from its lowest to its highest score before weighing. `createVectorIndex` keeps 32-bit floats, and `fromJson` returns `false` for text that `toJson` did not write.

[embedding/D-001](./README.md#d-001) is still `proposed`; the work follows it, and the Owner asked for the build.
