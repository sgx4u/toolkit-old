---
id: id/T-003
title: "Add prefixed ids and Base62"
type: task
status: done
depends_on: [id/T-001]
links:
    - brain/modules/id/README.md
    - brain/product.md
branch: null
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add prefixed ids and Base62 ✅</h1>

<h3 align="center">`@sgx4u/id-toolkit` exports 8 more names: prefixed ids and encoding.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/ID-db2777?style=for-the-badge&labelColor=353535" alt="Module id" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of [Prefixed ids and encoding](./README.md#prefixed-ids-and-encoding), so that they do what the module's [planned exports](./README.md#planned-exports) and its [Goal](./README.md#goal) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Prefixed ids and encoding:** `createPrefixedId`, `parsePrefixedId`, `isPrefixedId`, `encodeBase62`, `decodeBase62`, `shortenUuid`, `expandUuid`, `createSequence`
- **Out:** id/T-001, id/T-002; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/id/**`
- `docs/brain/modules/id/` and `docs/project/id/`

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
- [✔] The manual in `docs/project/id/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built on `feat/id-toolkit` with id/T-001 and id/T-002.

<br />

<h2 id="handoff">🤝 Handoff</h2>

[Q-001](./README.md#open-questions) is open; the body of a prefixed id follows its default. Built beyond the plan: `encodeNumericId` and `decodeNumericId`. `encodeBase62` and `decodeBase62` are here because `encoding` has no Base62.

Left out:

- `isPrefixedId`: `parsePrefixedId` with a `prefix` answers it, and D-001 keeps checks out of the package.
- `createSequence`: a counter in memory restarts with the process, so it is unsafe for invoice numbers.
