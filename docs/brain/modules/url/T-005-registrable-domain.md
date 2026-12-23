---
id: url/T-005
title: "Add the registrable domain"
type: task
status: done
depends_on: [url/T-001]
links:
    - brain/modules/url/README.md
    - brain/product.md
branch: feat/url-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add the registrable domain ✅</h1>

<h3 align="center">`@sgx4u/url-toolkit`: `getRegistrableDomain`, from the Public Suffix List.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--005-0d9488?style=for-the-badge&labelColor=353535" alt="T-005" />
    <img src="https://img.shields.io/badge/URL-db2777?style=for-the-badge&labelColor=353535" alt="Module url" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports listed under Scope, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Sites:** `getRegistrableDomain`, the list it reads and the script that writes it
- **Out:** url/T-001, url/T-002, url/T-003, url/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/url/**`
- `docs/brain/modules/url/` and `docs/project/url/`
- `docs/project/README.md` and `docs/glossary.md`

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
- [✔] The module README: built exports described in the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/url/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Built `getRegistrableDomain` with the cases of the list's own test file, docs and the full checks.

<br />

<h2 id="handoff">🤝 Handoff</h2>

**For the Owner to confirm:** [Q-001](./README.md#open-questions) asked whether to build this function. It is built, following the preference that a large data set is no reason to leave a useful function out. It adds about 35 kB compressed to an app that imports it, and nothing to the other functions. The list is MPL 2.0 and its file keeps that notice; the package's `license` field stays `MIT`.

The private part of the list counts by default, as in browsers. The list is a copy: to update it, follow the comment of `packages/url/scripts/write-data.mjs`.

[url/D-001](./README.md#d-001) is still `proposed`; the code follows it and waits for the Owner to accept or change it.
