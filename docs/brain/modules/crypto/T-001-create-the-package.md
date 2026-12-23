---
id: crypto/T-001
title: "Create the crypto package with hashing and HMAC"
type: task
status: done
depends_on: []
links:
    - brain/modules/crypto/README.md
    - brain/product.md
branch: feat/crypto-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the crypto package with hashing and HMAC ✅</h1>

<h3 align="center">`@sgx4u/crypto-toolkit` gets its hashing and HMAC.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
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
    - Create `packages/crypto` with `pnpm exec turbo gen package`, and add it wherever the packages are listed.
    - **Hashing and HMAC:** `hashData`, `verifyHash`, `signHmac`, `verifyHmac`, `isEqualConstantTime`, `getRandomBytes`, `getRandomString`
- **Out:** crypto/T-002, crypto/T-003, crypto/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/crypto/**`
- `docs/brain/modules/crypto/` and `docs/project/crypto/`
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
- [✔] The manual written in `docs/project/crypto/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `hashData`, `signHmac`, `verifyHmac` and `isEqualConstantTime` in the new `packages/crypto`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out:

- `verifyHash`: `hashData` and a comparison; a plain digest is seldom secret.
- `getRandomBytes`: `crypto.getRandomValues(new Uint8Array(count))` does it.
- `getRandomString`: a random string from an alphabet belongs to the planned [`id`](../id/README.md) package.

[crypto/D-001](./README.md#d-001) is `proposed`; the code follows it, and only the Owner can accept it.
