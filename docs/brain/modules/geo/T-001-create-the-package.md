---
id: geo/T-001
title: "Create the geo package with coordinates and distances"
type: task
status: done
depends_on: []
links:
    - brain/modules/geo/README.md
    - brain/product.md
branch: feat/geo-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the geo package with coordinates and distances ✅</h1>

<h3 align="center">Coordinates, units, distance and direction in `@sgx4u/geo-toolkit`.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/GEO-db2777?style=for-the-badge&labelColor=353535" alt="Module geo" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports for coordinates and units and for distance and direction, so that they do what the module's [Goal](./README.md#goal) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - Create `packages/geo` with `pnpm exec turbo gen package`, and add it wherever the packages are listed.
    - **Coordinates and units:** `isValidLatitude`, `isValidLongitude`, `isValidCoordinate`, `normalizeLongitude`, `parseCoordinate`, `formatCoordinate`, `convertDistance`
    - **Distance and direction:** `getDistance`, `getBearing`, `getCompassDirection`, `getDestinationPoint`, `getMidpoint`, `getIntermediatePoint`, `getPathLength`, `getSpeed`
- **Out:** geo/T-002, geo/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/geo/**`
- `docs/brain/modules/geo/` and `docs/project/geo/`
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
- [✔] The module README: built exports named in the **Goal**, and **Code** and **Rules** where they changed
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual written in `docs/project/geo/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built with tests, docs and checks on `feat/geo-toolkit`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Built with the Owner's word to build the planned package; [geo/D-001](./README.md#d-001) stays `proposed` and waits for acceptance, and the code follows it. [Q-001](./README.md#open-questions) stays open with its default: `accurate: true` measures on the ellipsoid by Karney's method, checked against GeographicLib values.

Left out: `isValidLatitude`, `isValidLongitude` (`isInRange` of `number`), `normalizeLongitude` (`wrapNumber`) and `getSpeed` (a division). `convertDistance` is left out too: `convertUnit` of [`unit`](../unit/README.md) converts a length.
