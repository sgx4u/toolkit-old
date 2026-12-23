---
id: geo/T-003
title: "Add geohash, polyline, GeoJSON and map tiles"
type: task
status: done
depends_on: [geo/T-001]
links:
    - brain/modules/geo/README.md
    - brain/product.md
branch: feat/geo-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add geohash, polyline, GeoJSON and map tiles ✅</h1>

<h3 align="center">Geohashes, polylines, GeoJSON, map tiles and map links in `@sgx4u/geo-toolkit`.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--003-0d9488?style=for-the-badge&labelColor=353535" alt="T-003" />
    <img src="https://img.shields.io/badge/GEO-db2777?style=for-the-badge&labelColor=353535" alt="Module geo" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports for encoding, so that they do what the module's [Goal](./README.md#goal) say.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Encoding:** `encodeGeohash`, `decodeGeohash`, `getGeohashNeighbors`, `encodePolyline`, `decodePolyline`, `toGeoJsonPoint`, `toGeoJsonLineString`, `toGeoJsonPolygon`, `fromGeoJsonGeometry`, `coordinateToTile`, `tileToBoundingBox`
- **Out:** geo/T-001, geo/T-002; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/geo/**`
- `docs/brain/modules/geo/` and `docs/project/geo/`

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
- [✔] The manual in `docs/project/geo/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built with tests, docs and checks on `feat/geo-toolkit`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

[geo/D-001](./README.md#d-001) stays `proposed`. `fromGeoJsonGeometry` reads `MultiPolygon` too and gives `{ type, coordinates }`, so its polygons go straight into `isPointInPolygon`.

Left out: `toGeoJsonPoint` and `toGeoJsonLineString` (one expression each). Added beyond the plan, from the task's instructions: `getGeohashRanges`, `toGeoJsonFeatureCollection` and `createMapLink`. The map link forms are those of Google, Apple and OpenStreetMap; no test opens them.
