---
id: version/T-001
title: "Create the version package"
type: task
status: done
depends_on: []
links:
    - brain/modules/version/README.md
    - brain/product.md
branch: feat/version-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the version package ✅</h1>

<h3 align="center">`@sgx4u/version-toolkit` reads, compares and increments versions.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/VERSION-db2777?style=for-the-badge&labelColor=353535" alt="Module version" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the package, so that it does what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** `parseVersion`, `compareVersions`, `satisfiesVersionRange`, `findLatestVersion`, `incrementVersion`, `getVersionDifference`, `extractVersion`, and a line in the JSDoc of `sortNatural` in `packages/array`.
- **Out:** other packages, publishing and a changeset.

<br />

<h2 id="files">📁 Files</h2>

- `packages/version/**`
- `packages/array/src/sort-natural/sort-natural.ts`
- `docs/brain/modules/version/` and `docs/project/version/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees.
- [✔] Range matching, comparison, increments and extraction were compared with `semver` 7.8.6 on random input, and each difference is in the JSDoc.
- [✔] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README, the manual in `docs/project/version/`, the lists of modules and manuals, and the glossary
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Built the seven exports and compared them with `semver` 7.8.6 on random versions and ranges.
- 2026-12-23 — Made `incrementVersion` throw for an unknown release type, and `extractVersion` prefer a number with a dot.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out:

- `sortVersions`: sorting with `compareVersions` does it; only the handling of bad entries would be added.
- `isPrereleaseVersion`, `isStableVersion`: one property of `parseVersion`.
- `doVersionRangesOverlap`, `getMinimumVersion`: package managers only.
- `isVersionRange`: a format check belongs in `validate`, beside `isSemVer`.
- `formatVersion`: a join.
- Calendar, Python and Maven versions: other rules, few callers.

The comparison with `semver` was a scratch script, because `semver` is not in the pnpm catalog.

[D-001](./README.md#d-001) is `proposed`.
