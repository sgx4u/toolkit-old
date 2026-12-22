---
id: http/T-002
title: "Add MIME types"
type: task
status: done
depends_on: []
links:
    - brain/modules/http/README.md
    - brain/product.md
branch: feat/http-additions
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add MIME types ✅</h1>

<h3 align="center">`@sgx4u/http-toolkit` exports 5 more names: MIME types.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--002-0d9488?style=for-the-badge&labelColor=353535" alt="T-002" />
    <img src="https://img.shields.io/badge/HTTP-db2777?style=for-the-badge&labelColor=353535" alt="Module http" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports under [Scope](#scope), so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **MIME types:** `MIME_TYPES`, `getMimeType`, `getExtension`, `parseMimeType`, `isTextMimeType`, `isJsonMimeType`, `getMimeCategory`
- **Out:** http/T-001, http/T-003, http/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/http/**`
- `docs/brain/modules/http/` and `docs/project/http/`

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
- [✔] The manual in `docs/project/http/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `getMimeType`, `getExtension`, `isTextMimeType`, `isJsonMimeType` and `getMimeCategory`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out: `parseMimeType`, because `parseContentType` of [T-003](./T-003-negotiation-and-cookies.md) is the one reader of a media type and gives the suffix too, and `MIME_TYPES`, because a literal such as `"application/json"` is as clear as a name for it.

The table in `src/data/mime-types.data.ts` is written by hand, not by a script from a pinned source, because the package takes no third-party dependency to read one from.

[http/D-001](./README.md#d-001) is still `proposed`.
