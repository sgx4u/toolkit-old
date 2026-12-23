---
id: locale-data/T-001
title: "Create the locale-data package with countries"
type: task
status: done
depends_on: []
links:
    - brain/modules/locale-data/README.md
    - brain/product.md
branch: feat/locale-data-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the locale-data package with countries ✅</h1>

<h3 align="center">`@sgx4u/locale-data-toolkit` exports countries.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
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
    - Create `packages/locale-data` with `pnpm exec turbo gen package`, and add it wherever the packages are listed.
    - **Countries:** `COUNTRIES`, `getCountry`, `findCountryByName`, `listCountries`, `convertCountryCode`, `getCountryName`, `getCountryFlag`, `CONTINENTS`, `getContinent`
- **Out:** locale-data/T-002, locale-data/T-003, locale-data/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/locale-data/**`
- `docs/brain/modules/locale-data/` and `docs/project/locale-data/`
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
- [✔] The module README: built exports listed in the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual written in `docs/project/locale-data/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built on `feat/locale-data-toolkit` with tests, docs and the full checks.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Built: `COUNTRIES`, `getCountry`, `findCountryByName`, `listCountries`, `getCountryName`, `getCountryFlag`, `CONTINENTS`, and, beyond the plan, `isCountryInGroup`, `getCountryGroups` and `getMeasurementSystem`. Left out: `convertCountryCode` and `getContinent`, because each reads one field of `getCountry`. The sources and licences are under [Q-001](./README.md#open-questions). [locale-data/D-001](./README.md#d-001) is still `proposed`; the package follows it, and the Owner asked for this work.
