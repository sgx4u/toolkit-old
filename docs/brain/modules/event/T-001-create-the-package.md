---
id: event/T-001
title: "Create the event package with its emitter"
type: task
status: done
depends_on: []
links:
    - brain/modules/event/README.md
    - brain/product.md
branch: feat/event-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the event package with its emitter ✅</h1>

<h3 align="center">`@sgx4u/event-toolkit` has its emitter and reads the events of an `EventTarget`.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/EVENT-db2777?style=for-the-badge&labelColor=353535" alt="Module event" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports under **Scope**, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - Create `packages/event` with `pnpm exec turbo gen package`, and add it wherever the packages are listed.
    - **Emitter:** `createEventEmitter`, `createTopicEmitter`, `combineUnsubscribers`, `createDisposer`
    - **Event targets:** `listen`, `listenOnce`, `createTypedEventTarget`, `toAsyncIterator`
- **Out:** event/T-002, event/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/event/**`
- `docs/brain/modules/event/` and `docs/project/event/`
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
- [✔] The manual written in `docs/project/event/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Created `packages/event` with `createEventEmitter`, `listenOnce` and `iterateEvents`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

[event/D-001](./README.md#d-001) is still `proposed`; the work was built on it.

`iterateEvents` is the planned `toAsyncIterator`, renamed because `async` has `toAsyncIterable`, which does another job.

Left out:

- `createTopicEmitter`: patterns lose the payload types, and `onAny` with a test covers most uses.
- `combineUnsubscribers`: one line.
- `createDisposer`: `DisposableStack` does this in current engines.
- `listen`: `addEventListener` with a `signal` already removes the listener.
- `createTypedEventTarget`: a type cast around `EventTarget`; `createEventEmitter` is the typed way.
