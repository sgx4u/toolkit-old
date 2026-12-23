---
id: sse/T-003
title: "Add a client that reconnects"
type: task
status: done
depends_on: [sse/T-001]
links:
    - brain/modules/sse/README.md
    - brain/product.md
branch: null
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add a client that reconnects ✅</h1>

<h3 align="center">`@sgx4u/sse-toolkit` has a client that reconnects.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/SSE-db2777?style=for-the-badge&labelColor=353535" alt="Module sse" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports under **Scope**, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Client:** `connectServerSentEvents`, `isServerSentEventResponse`
- **Out:** sse/T-001, sse/T-002, llm/T-001; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/sse/**`
- `docs/brain/modules/sse/` and `docs/project/sse/`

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
- [✔] The module README: **Goal**, **Code** and **Rules** say what was built
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/sse/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built the client and tested it against a `node:http` server.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Built: `connectServerSentEvents` with `idleTimeout`. Left out: `isServerSentEventResponse`, one header check that the client and the reader make themselves. Reconnects are off by default for a method that is not `GET`. Statuses 408, 429, 500, 502, 503 and 504 are tried again; `finalStatuses` ends on any of them. A `Retry-After` header is not read; the wait backs off.

[sse/D-001](./README.md#d-001) is still `proposed`; it waits for the Owner.
