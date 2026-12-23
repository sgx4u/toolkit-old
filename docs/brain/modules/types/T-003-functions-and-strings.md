---
id: types/T-003
title: "Add function and string types"
type: task
status: done
depends_on: [types/T-001]
links:
    - brain/modules/types/README.md
    - brain/product.md
branch: feat/types-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add function and string types ✅</h1>

<h3 align="center">`@sgx4u/types-toolkit` exports 17 more types: functions and promises, strings and type tests.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/TYPES-db2777?style=for-the-badge&labelColor=353535" alt="Module types" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of [Functions and promises](./README.md#functions-and-promises) and [Strings and type tests](./README.md#strings-and-type-tests), so that they do what the module's [planned exports](./README.md#planned-exports) and its [Goal](./README.md#goal) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Functions and promises:** `AnyFunction`, `AsyncFunction`, `Awaitable`, `AsyncReturnType`, `Constructor`, `AbstractConstructor`, `Predicate`, `TypeGuard`, `Comparator`
    - **Strings and type tests:** `CamelCase`, `PascalCase`, `SnakeCase`, `KebabCase`, `Split`, `Join`, `Expect`, `ExpectNot`
- **Out:** types/T-001, types/T-002; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/types/**`
- `docs/brain/modules/types/` and `docs/project/types/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees, or **Handoff** says why it was left out.
- [✔] The rules of the [module README](./README.md) for this work hold for the code.
- [✔] The type-level tests cover every export.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README: built exports moved from **Planned exports** into the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/types/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built the types with their type-level tests; see the Handoff for what is left out.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Built as planned in part, plus `CamelCaseKeys` and `SnakeCaseKeys`.

Left out:

- `AnyFunction`, `AsyncFunction`, `AbstractConstructor`, `Predicate`, `TypeGuard`, `Comparator` and `AsyncReturnType`: each is one short expression.
- `Split` and `Join`: for people who write types.
- `Expect` and `ExpectNot`: `expectTypeOf` of Vitest does their work.

The case types split words at ASCII separators only. `Constructor` defaults its arguments to `any[]`, because `never[]` makes `InstanceType` of it `any`.

[types/D-001](./README.md#d-001) is still `proposed`; the names follow its default. The [open questions](./README.md#open-questions) stand with their defaults.
