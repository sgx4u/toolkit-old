---
id: money/T-002
title: "Add splitting, tax and discounts"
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
<h1 align="center">✅ Add splitting, tax and discounts ✅</h1>

<h3 align="center">`@sgx4u/money-toolkit` exports 11 more names: splitting, tax and discount.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--002-0d9488?style=for-the-badge&labelColor=353535" alt="T-002" />
    <img src="https://img.shields.io/badge/MONEY-db2777?style=for-the-badge&labelColor=353535" alt="Module money" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the splitting, tax and discount exports, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Splitting, tax and discount:** `allocateMoney`, `splitMoneyEvenly`, `getPercentageOfMoney`, `addTax`, `extractTax`, `applyDiscount`, `applyDiscounts`, `roundToCashIncrement`, `sumLineItems`
- **Out:** money/T-001, money/T-003, money/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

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

<br />

<h2 id="handoff">🤝 Handoff</h2>

**Left out:** `getPercentageOfMoney` is `multiplyMoney` by the rate. `addTaxes`, `extractTaxes` and `calculateTieredAmount` are built beside the planned names.

The module's rounding [Rule](./README.md#rules) and Goal 6 say that a single result is rounded once, and that each line amount, discount and tax is rounded as it is reported. `sumLineItems` and `applyDiscounts` work this way, so that their listed parts add up.

[money/D-001](./README.md#d-001) is still `proposed`; the code follows it.
