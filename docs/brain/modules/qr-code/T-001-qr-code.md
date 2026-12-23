---
id: qr-code/T-001
title: "Add the QR code package"
type: task
status: done
depends_on: []
links:
    - brain/modules/qr-code/README.md
    - brain/product.md
branch: feat/qr-code-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add the QR code package ✅</h1>

<h3 align="center">`@sgx4u/qr-code-toolkit` makes QR codes.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/QR__CODE-db2777?style=for-the-badge&labelColor=353535" alt="Module qr-code" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the package, so that it does what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** the package, `createQrCode` and `formatQrCodeSvg`, and their docs.
- **Out:** the [Goal](./README.md#goal)'s out-of-scope list; other packages, publishing and a changeset.

<br />

<h2 id="files">📁 Files</h2>

- `packages/qr-code/**`
- `docs/brain/modules/qr-code/` and `docs/project/qr-code/`
- The lists of packages in `docs/`, and `pnpm-lock.yaml`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees.
- [✔] Every version and level makes the expected modules, and the capacities match the standard.
- [✔] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/qr-code/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Built `createQrCode` and `formatQrCodeSvg`. Outside the repository, 1,920 codes (40 versions, 4 levels, 6 kinds of text, a full and a short length) matched a second implementation module for module and were read back by a scanner library.

<br />

<h2 id="handoff">🤝 Handoff</h2>

- `minimumVersion` is an option of `createQrCode` only.
- The scanner library used, `jsqr` 1.4, cannot read version 23 because its table has a wrong alignment position (74 where the standard has 78). With that one number corrected it reads every version 23 code.
