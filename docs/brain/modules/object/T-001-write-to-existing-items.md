---
id: object/T-001
title: "Write to existing items of a large array"
type: task
status: done
depends_on: []
links:
    - brain/modules/object/README.md
    - brain/product.md
branch: task/object-T-001
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Write to existing items of a large array ✅</h1>

<h3 align="center">`@sgx4u/object-toolkit`: the array index limit stops only a write that makes an array longer.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/OBJECT-db2777?style=for-the-badge&labelColor=353535" alt="Module object" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Let a path write change an array item that exists, however high its index, as [Q-001](./README.md#open-questions) answers. Before this task such a write did nothing, so `applyObjectPatch` could lose a change that `diffObjects` found.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** `canWrite` and `canRemove` in `utils/write-path.util.ts`, the Rule about `maxArrayIndex` in the module README, and the JSDoc and docs that state the limit.
- **Out:** the value of the limit, and `maxDepth`.

<br />

<h2 id="files">📁 Files</h2>

- `packages/object/**`
- `docs/brain/modules/object/` and `docs/project/object/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] A write to, below or a removal below an item that exists above `maxArrayIndex` works.
- [✔] A write above `maxArrayIndex` that would make the array longer still does nothing.
- [✔] `applyObjectPatch` with the patch of `diffObjects` gives the second value for an array longer than `maxArrayIndex`, when the change does not make it longer.
- [✔] The Rule and the JSDoc say what the code does.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README: built exports described in the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/object/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written from [Q-001](./README.md#open-questions).
- 2026-12-23 — Started on `task/object-T-001`.
- 2026-12-23 — Built, with tests for `setPath`, `unsetPath`, `applyObjectPatch` and `revertObjectPatch`, docs and the full checks.

<br />

<h2 id="handoff">🤝 Handoff</h2>

A change that adds items above the limit is still skipped, so a patch between a short array and one of more than 100,001 items is applied only in part. The JSDoc and the manual say so. A removal never makes an array longer, so `unsetPath` and `omitPaths` have no index limit.
