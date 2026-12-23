---
id: unit/T-001
title: "Create the unit package"
type: task
status: done
depends_on: []
links:
    - brain/modules/unit/README.md
    - brain/product.md
branch: feat/unit-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the unit package ✅</h1>

<h3 align="center">`@sgx4u/unit-toolkit` converts and splits units of measure.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/UNIT-db2777?style=for-the-badge&labelColor=353535" alt="Module unit" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build `convertUnit` and `splitUnit`, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** the package, its two functions, its README and manual.
- **Out:** data sizes, money, time zones, durations; other packages, publishing and a changeset.

<br />

<h2 id="files">📁 Files</h2>

- `packages/unit/**`
- `docs/brain/modules/unit/` and `docs/project/unit/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Every unit has a published conversion value in the tests, and a round trip holds between any two units of a kind.
- [✔] A rounded split carries into the larger unit and keeps one sign.
- [✔] The types refuse two kinds of measure, and at run time the call gives `undefined`.
- [✔] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked, and the module README written
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/unit/` and the glossary

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Built `convertUnit` and `splitUnit` on `feat/unit-toolkit`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

- Data sizes are left out: `formatBytes` and `parseBytes` of `number` handle them.
- The planned [`geo`](../geo/README.md) package lists a `convertDistance`, which `convertUnit` covers. Its plan is unchanged.
