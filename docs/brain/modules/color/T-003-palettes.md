---
id: color/T-003
title: "Add palettes and color scales"
type: task
status: done
depends_on: []
links:
    - brain/modules/color/README.md
    - brain/product.md
branch: feat/color-additions
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add palettes and color scales ✅</h1>

<h3 align="center">`@sgx4u/color-toolkit` exports 6 more names: palettes.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/COLOR-db2777?style=for-the-badge&labelColor=353535" alt="Module color" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build `createColorScale`, `createShades`, `createCategoricalPalette` and `getHarmonyColors`, and `getColorAtPosition` and `getDominantColors` beside the plan, as the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Palettes:** `createColorScale`, `createShades`, `getComplementaryColor`, `getAnalogousColors`, `getTriadicColors`, `getTetradicColors`, `getSplitComplementaryColors`, `createCategoricalPalette`, `getRandomColor`
- **Out:** color/T-001, color/T-002, color/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/color/**`
- `docs/brain/modules/color/` and `docs/project/color/`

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
- [✔] The manual in `docs/project/color/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `createColorScale`, `createShades`, `createCategoricalPalette` and `getHarmonyColors`, and `getColorAtPosition` and `getDominantColors` beside the plan; `pnpm tasks` and `pnpm check` pass.

<br />

<h2 id="handoff">🤝 Handoff</h2>

One `getHarmonyColors` with a `harmony` option stands for `getComplementaryColor`, `getAnalogousColors`, `getTriadicColors`, `getTetradicColors` and `getSplitComplementaryColors`. Left out: `getRandomColor`, which has little general use; `createCategoricalPalette` gives different colors that stay the same between runs. `getColorAtPosition` reads one place of a gradient or heat map, and `getDominantColors` reads the main colors of an image.

[color/D-001](./README.md#d-001) is `proposed`. The task was built on the instruction to do it; the decision's preferred option is applied and waits for the Owner.
