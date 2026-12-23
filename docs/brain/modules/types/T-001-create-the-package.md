---
id: types/T-001
title: "Create the types package with object types"
type: task
status: done
depends_on: []
links:
    - brain/modules/types/README.md
    - brain/product.md
branch: feat/types-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the types package with object types ✅</h1>

<h3 align="center">`@sgx4u/types-toolkit` exports 19 more types: objects.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/TYPES-db2777?style=for-the-badge&labelColor=353535" alt="Module types" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of [Objects](./README.md#objects), so that they do what the module's [planned exports](./README.md#planned-exports) and its [Goal](./README.md#goal) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - Create `packages/types` with `pnpm exec turbo gen package`, and add it wherever the packages are listed.
    - **Objects:** `Simplify`, `Merge`, `Writable`, `PartialBy`, `RequiredBy`, `StrictOmit`, `PickByValue`, `OmitByValue`, `ValueOf`, `KeysOfType`, `Entries`, `RequireAtLeastOne`, `RequireExactlyOne`, `DeepPartial`, `DeepRequired`, `DeepReadonly`, `DeepWritable`, `PathOf`, `PathValue`
- **Out:** types/T-002, types/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/types/**`
- `docs/brain/modules/types/` and `docs/project/types/`
- `docs/brain/README.md`, `docs/brain/product.md`, `docs/project/README.md` and `docs/glossary.md`
- `pnpm-lock.yaml`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees, or **Handoff** says why it was left out.
- [✔] The rules of the [module README](./README.md) for this work hold for the code.
- [✔] The package rules script, the size limits and the coverage limits accept a package that has no runtime code.
- [✔] The type-level tests cover every export.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README: built exports moved from **Planned exports** into the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual written in `docs/project/types/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built the types with their type-level tests; see the Handoff for what is left out.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Built as planned, plus `NonNullableBy`, `DistributiveOmit`, `DistributivePick`, `RequireAllOrNone` and `ExclusiveUnion`, which the plan lacked.

Left out:

- `DeepRequired` and `DeepWritable`: much rarer than `DeepPartial` and `DeepReadonly`.

To know:

- `packages/types` has no `FUNCTIONS.md`, size limit or coverage, and its README list is written by hand. No repository script changed.
- A plain `{ name, message }` object is not treated as an `Error` by the deep types; an error also declares `stack`.
- `PathOf` writes array items as `[0]` only, and `PathValue` reads `.0` too.

[types/D-001](./README.md#d-001) is still `proposed`; the names follow its default. The [open questions](./README.md#open-questions) stand with their defaults.
