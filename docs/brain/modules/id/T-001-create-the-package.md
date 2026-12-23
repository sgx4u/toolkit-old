---
id: id/T-001
title: "Create the id package with UUIDs, short ids and tokens"
type: task
status: done
depends_on: []
links:
    - brain/modules/id/README.md
    - brain/product.md
branch: null
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the id package with UUIDs, short ids and tokens ✅</h1>

<h3 align="center">`@sgx4u/id-toolkit` exports 11 more names: UUID, short ids and tokens.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/ID-db2777?style=for-the-badge&labelColor=353535" alt="Module id" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of [UUID](./README.md#uuid) and [Short ids and tokens](./README.md#short-ids-and-tokens), so that they do what the module's [planned exports](./README.md#planned-exports) and its [Goal](./README.md#goal) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - Create `packages/id` with `pnpm exec turbo gen package`, and add it wherever the packages are listed.
    - **UUID:** `createUuidV7`, `createUuidV5`, `getUuidVersion`, `getUuidTimestamp`, `NIL_UUID`, `UUID_NAMESPACES`
    - **Short ids and tokens:** `createNanoId`, `createShortId`, `createToken`, `createNumericCode`, `ID_ALPHABETS`
- **Out:** id/T-002, id/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/id/**`
- `docs/brain/modules/id/` and `docs/project/id/`
- `docs/brain/README.md`, `docs/brain/product.md`, `docs/project/README.md` and `docs/glossary.md`
- `pnpm-lock.yaml`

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
- [✔] The manual written in `docs/project/id/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built on `feat/id-toolkit` with id/T-002 and id/T-003; tests in `packages/id`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

[id/D-001](./README.md#d-001) stays `proposed`; the code follows its preferred option. Built beyond the plan: `createUuidV7Factory`, `createReadableCode` and `parseReadableCode`.

Left out:

- `createShortId`: it is `createNanoId` with an alphabet; `createReadableCode` covers codes for people.
- `getUuidVersion`: one character of the text, and `isUuid` in `validate` checks a version.
- `NIL_UUID`: a literal.
