---
id: event/T-004
title: "Save a store to storage"
type: task
status: todo
depends_on: []
links:
    - brain/modules/event/README.md
    - brain/product.md
branch: null
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Save a store to storage ✅</h1>

<h3 align="center">`@sgx4u/event-toolkit`: `persistStore`, with the storage passed in.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--004-0d9488?style=for-the-badge&labelColor=353535" alt="T-004" />
    <img src="https://img.shields.io/badge/EVENT-db2777?style=for-the-badge&labelColor=353535" alt="Module event" />
    <img src="https://img.shields.io/badge/STATUS_-_TODO-6b7280?style=for-the-badge&labelColor=353535" alt="Status: todo" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build `persistStore`, which loads a store of `createStore` from a storage and saves its changes, as [Q-002](./README.md#open-questions) answers.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** `persistStore` for a storage the caller passes in, any object with `getItem`, `setItem` and `removeItem`, that answers at once or with a promise. It handles a version with a migration, the fields to keep, and a way to stop saving.
- **Out:** a storage of our own, IndexedDB, messages between tabs, React hooks, and saving a state machine.

<br />

<h2 id="files">📁 Files</h2>

- `packages/event/**`
- `docs/brain/modules/event/` and `docs/project/event/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [ ] A saved state is loaded into a new store, and only the chosen fields are saved.
- [ ] Data of an older version goes through the migration.
- [ ] Damaged data, a failing migration and a storage that throws, such as a full one, never crash the app: the store keeps its state and the caller is told.
- [ ] With a storage that answers later, a change made before the load ends is not lost.
- [ ] The package's input sweep covers it.
- [ ] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [ ] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [ ] The module README: built exports described in the **Goal**, and **Code** and **Rules** where they changed
- [ ] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [ ] The manual in `docs/project/event/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written from [Q-002](./README.md#open-questions).

<br />

<h2 id="handoff">🤝 Handoff</h2>

None yet.
