---
id: locale-data/T-003
title: "Add languages"
type: task
status: done
depends_on: [locale-data/T-001]
links:
    - brain/modules/locale-data/README.md
    - brain/product.md
branch: feat/locale-data-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add languages ✅</h1>

<h3 align="center">`@sgx4u/locale-data-toolkit` exports languages.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/LOCALE--DATA-db2777?style=for-the-badge&labelColor=353535" alt="Module locale-data" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports under **Scope**, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Languages:** `LANGUAGES`, `getLanguage`, `listLanguages`, `isLanguageCode`, `getLanguageName`, `getCountryLanguages`
- **Out:** locale-data/T-001, locale-data/T-002, locale-data/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/locale-data/**`
- `docs/brain/modules/locale-data/` and `docs/project/locale-data/`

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
- [✔] The module README: built exports listed in the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/locale-data/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built on `feat/locale-data-toolkit` with tests, docs and the full checks.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Built: `LANGUAGES`, `getLanguage`, `listLanguages` and `getLanguageName`. Left out: `isLanguageCode`, a check that belongs beside `isCountryCode` in `validate`, and `getCountryLanguages`, the `languages` field of a country. Official languages without an ISO 639-1 code are not listed, and Filipino is written as `tl`. [locale-data/D-001](./README.md#d-001) is still `proposed`; the package follows it, and the Owner asked for this work.
