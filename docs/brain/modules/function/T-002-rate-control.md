---
id: function/T-002
title: "Add debounce and throttle"
type: task
status: done
depends_on: [function/T-001]
links:
    - brain/modules/function/README.md
    - brain/product.md
branch: feat/function-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add debounce and throttle ✅</h1>

<h3 align="center">`@sgx4u/function-toolkit` gets `debounce`, `throttle`, `debounceAsync`, `throttleByAnimationFrame`, `debounceByKey` and `collectCalls`.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--002-0d9488?style=for-the-badge&labelColor=353535" alt="T-002" />
    <img src="https://img.shields.io/badge/FUNCTION-db2777?style=for-the-badge&labelColor=353535" alt="Module function" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build `debounce`, `throttle`, `debounceAsync`, `throttleByAnimationFrame`, `debounceByKey` and `collectCalls`, as the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Rate control:** `debounce`, `throttle`, `debounceAsync`, `throttleByAnimationFrame`, `debounceByKey`, `collectCalls`
- **Out:** function/T-001, function/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/function/**`
- `docs/brain/modules/function/` and `docs/project/function/`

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
- [✔] The module README: built exports in the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/function/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `debounce`, `throttle`, `debounceAsync`, `throttleByAnimationFrame`, `debounceByKey` and `collectCalls`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Nothing planned is left out. `debounceByKey` and `collectCalls` were not in the plan. `createBatcher` of `async` loads a value per key, and `collectCalls` hands over items that need no answer.

[function/D-001](./README.md#d-001) is still `proposed`; the code follows it.
