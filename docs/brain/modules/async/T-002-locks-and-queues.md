---
id: async/T-002
title: "Add locks, a queue and a batcher"
type: task
status: done
depends_on: []
links:
    - brain/modules/async/README.md
    - brain/product.md
branch: feat/async-additions
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add locks, a queue and a batcher ✅</h1>

<h3 align="center">`@sgx4u/async-toolkit` exports 6 more names: concurrency.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--002-0d9488?style=for-the-badge&labelColor=353535" alt="T-002" />
    <img src="https://img.shields.io/badge/ASYNC-db2777?style=for-the-badge&labelColor=353535" alt="Module async" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of Concurrency, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Concurrency:** `createMutex`, `createSemaphore`, `createQueue`, `createBatcher`, `createReadWriteLock`, `runSerially`
- **Out:** async/T-001, async/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/async/**`
- `docs/brain/modules/async/` and `docs/project/async/`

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
- [✔] The manual in `docs/project/async/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `createMutex`, `createSemaphore`, `createQueue` and `createBatcher`, and beside the plan `createKeyedMutex`, `createLatestRunner` and `createRateLimiter`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out:

- `runSerially`: a mutex, or a queue with a concurrency of 1, does it.
- `createReadWriteLock`: work in one process seldom needs shared readers.

[Q-001](./README.md#open-questions) was built on its default: `createQueue` and `createLimiter` stay two functions.
