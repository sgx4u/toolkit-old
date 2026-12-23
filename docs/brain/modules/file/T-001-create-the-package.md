---
id: file/T-001
title: "Create the file package with its readers"
type: task
status: done
depends_on: []
links:
    - brain/modules/file/README.md
    - brain/product.md
branch: feat/file-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the file package with its readers ✅</h1>

<h3 align="center">`@sgx4u/file-toolkit` exports 4 functions for a file a program was given.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/FILE-db2777?style=for-the-badge&labelColor=353535" alt="Module file" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** `packages/file` with `detectFileType`, `getImageDimensions`, `matchesFileAccept` and `splitFileName`, its module and its manual.
- **Out:** what [Scope](./README.md#scope) of the module leaves out; publishing and a changeset.

<br />

<h2 id="files">📁 Files</h2>

- `packages/file/**`
- `docs/brain/modules/file/` and `docs/project/file/`
- `docs/brain/README.md`, `docs/brain/product.md`, `docs/project/README.md` and `docs/glossary.md`
- `pnpm-lock.yaml`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

- [✔] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees.
- [✔] The rules of the [module README](./README.md) hold for the code.
- [✔] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done`, with every proven acceptance box ticked
- [✔] The module README written
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`
- [✔] The manual written in `docs/project/file/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last.

- 2026-12-23 — Built the four functions, their tests and the docs.

<br />

<h2 id="handoff">🤝 Handoff</h2>

[file/D-001](./README.md#d-001) is `proposed`. Left out, each with its reason under [Scope](./README.md#scope): `replaceFileExtension`, safe names, size helpers, binary detection, a combined file check, metadata removal, browser paths, ZIP reading and writing, and the old Office formats. The package depends on `@sgx4u/http-toolkit`, which is published first.
