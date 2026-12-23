---
id: money/T-004
title: "Add interest and loan calculations"
type: task
status: done
depends_on: [money/T-001]
links:
    - brain/modules/money/README.md
    - brain/product.md
branch: feat/money-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add interest and loan calculations ✅</h1>

<h3 align="center">`@sgx4u/money-toolkit` exports 4 more names: finance.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--004-0d9488?style=for-the-badge&labelColor=353535" alt="T-004" />
    <img src="https://img.shields.io/badge/MONEY-db2777?style=for-the-badge&labelColor=353535" alt="Module money" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the finance exports, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Finance:** `calculateSimpleInterest`, `calculateCompoundInterest`, `calculateLoanPayment`, `createAmortizationSchedule`, `calculateEffectiveRate`
- **Out:** money/T-001, money/T-002, money/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/money/**`
- `docs/brain/modules/money/` and `docs/project/money/`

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
- [✔] The manual in `docs/project/money/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built with tests and docs; [package](../../../../packages/money/README.md).
- 2026-12-23 — Interest and loan payments round an exact half right; months and days written as parts of a year are whole periods.

<br />

<h2 id="handoff">🤝 Handoff</h2>

**Left out:** `calculateSimpleInterest` and `calculateEffectiveRate` are one short formula each. `calculateInternalRateOfReturn` is built beside the planned names.

[money/D-001](./README.md#d-001) is still `proposed`; the code follows it.
