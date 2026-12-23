---
id: zip/T-001
title: "Create the zip package"
type: task
status: done
depends_on: []
links:
    - brain/modules/zip/README.md
    - brain/product.md
branch: feat/zip-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the zip package ✅</h1>

<h3 align="center">`@sgx4u/zip-toolkit` writes and reads ZIP archives.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/ZIP-db2777?style=for-the-badge&labelColor=353535" alt="Module zip" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Create the package with `createZip` and `readZip`, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** `createZip`, `readZip` and the package around them.
- **Out:** what the module lists as out of scope; publishing and a changeset.

<br />

<h2 id="files">📁 Files</h2>

- `packages/zip/**`
- `docs/brain/modules/zip/` and `docs/project/zip/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Both exports exist with JSDoc and tests that assert what a caller sees, including archives written by Python, `jszip`, `fflate`, `Compress-Archive` and Windows `tar`.
- [✔] The rules of the [module README](./README.md) for this work hold for the code.
- [✔] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README: **Goal**, **Code** and **Rules** describe what is built
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/zip/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Built `createZip` and `readZip`.
- 2026-12-23 — Settled the review: Windows PowerShell and `tar` archives and Unicode Path names are read, and a file that is also a folder is refused both ways.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Windows PowerShell 5.1's `Compress-Archive` writes backslashes for files in folders, so `readZip` reads them as `/` ([Q-001](./README.md#open-questions), for the Owner to confirm). `tar -C folder .` writes a `./` entry for the folder itself, which `readZip` leaves out like any folder. A name without the UTF-8 mark is read as UTF-8 when it is valid UTF-8, because macOS tools write such names, and as code page 437 otherwise.
