---
id: crypto/T-002
title: "Add one-time passwords"
type: task
status: done
depends_on: [crypto/T-001]
links:
    - brain/modules/crypto/README.md
    - brain/product.md
branch: feat/crypto-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add one-time passwords ✅</h1>

<h3 align="center">`@sgx4u/crypto-toolkit` gets its one-time passwords.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--002-0d9488?style=for-the-badge&labelColor=353535" alt="T-002" />
    <img src="https://img.shields.io/badge/CRYPTO-db2777?style=for-the-badge&labelColor=353535" alt="Module crypto" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports under **Scope**, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **One-time passwords:** `createOneTimePasswordSecret`, `getTotpCode`, `verifyTotpCode`, `getHotpCode`, `verifyHotpCode`, `formatOneTimePasswordUri`, `parseOneTimePasswordUri`, `createRecoveryCodes`
- **Out:** crypto/T-001, crypto/T-003, crypto/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/crypto/**`
- `docs/brain/modules/crypto/` and `docs/project/crypto/`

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
- [✔] The manual in `docs/project/crypto/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `createOneTimePasswordSecret`, `getTotpCode`, `verifyTotpCode`, `getHotpCode`, `formatOneTimePasswordUri` and `createRecoveryCodes`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out:

- `verifyHotpCode`: counter-based codes are rare in apps; `getHotpCode` and `isEqualConstantTime` check one.
- `parseOneTimePasswordUri`: only authenticator apps and importers need it.

The default HMAC is SHA-1, as [Q-002](./README.md#open-questions) says.
