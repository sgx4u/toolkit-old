---
id: money/T-003
title: "Add converting, formatting and parsing"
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
<h1 align="center">✅ Add converting, formatting and parsing ✅</h1>

<h3 align="center">`@sgx4u/money-toolkit` exports 5 more names: converting and formatting.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/MONEY-db2777?style=for-the-badge&labelColor=353535" alt="Module money" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the converting and formatting exports, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Converting and formatting:** `convertMoney`, `formatMoney`, `formatMoneyCompact`, `formatMoneyRange`, `parseMoney`
- **Out:** money/T-001, money/T-002, money/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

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
- 2026-12-23 — `parseMoney` reads compact amounts with their full value, refuses another currency and a bad locale.

<br />

<h2 id="handoff">🤝 Handoff</h2>

`parseMoney` first takes the marks of the requested currency off as whole marks and hands the rest to `parseCurrency` of `number` with a stand-in code that has the same separators and enough decimals. When that does not apply, `parseCurrency` reads the whole text and `parseMoney` refuses a mark of another currency. A number with more digits than the value keeps is refused. The round-trip test lists the locales whose output is not read back: their compact forms need `number` to read them. The marks `Intl` may not write are in `src/data/currency-marks.data.ts`; keep it in step with those `number` accepts.

[money/D-001](./README.md#d-001) is still `proposed`; the code follows it.
