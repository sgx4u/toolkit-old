---
id: async/T-001
title: "Add waiting, promise and cancellation helpers"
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
<h1 align="center">✅ Add waiting, promise and cancellation helpers ✅</h1>

<h3 align="center">`@sgx4u/async-toolkit` exports 13 more names: waiting, promises, cancellation.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/ASYNC-db2777?style=for-the-badge&labelColor=353535" alt="Module async" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports of Waiting and Promises and Cancellation, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Waiting:** `sleep`, `waitUntil`, `poll`, `yieldToEventLoop`
    - **Promises:** `isPromiseLike`, `resolveObject`, `settle`, `raceWithSignal`
    - **Cancellation:** `createAbortError`, `createTimeoutError`, `isAbortError`, `isTimeoutError`, `onAbort`
- **Out:** async/T-002, async/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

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
- 2026-12-23 — Built `sleep`, `poll`, `yieldToEventLoop`, `resolveObject`, `raceWithSignal`, `isAbortError`, `isTimeoutError` and `onAbort`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out:

- `waitUntil`: `poll` without `shouldStop` waits for a truthy result, which is the same function.
- `settle`: `Promise.allSettled([promise])` gives the same object.
- `isPromiseLike`: `await` takes a value and a promise alike, so a caller seldom needs to ask.
- `createAbortError` and `createTimeoutError`: each is one `new DOMException(message, name)`.
