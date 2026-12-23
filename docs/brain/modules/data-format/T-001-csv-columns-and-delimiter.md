---
id: data-format/T-001
title: "Add CSV import helpers, dotenv edits and subtitles"
type: task
status: done
depends_on: []
links:
    - brain/modules/data-format/README.md
    - brain/product.md
branch: feat/data-format-additions
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add CSV import helpers, dotenv edits and subtitles ✅</h1>

<h3 align="center">`@sgx4u/data-format-toolkit` exports 7 more names: CSV import, dotenv edits, subtitles.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/DATA--FORMAT-db2777?style=for-the-badge&labelColor=353535" alt="Module data-format" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the helpers for a CSV import, the dotenv edit and the subtitle pair, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Parsing:** `detectDelimiter`
    - **Row helpers:** `castCsvValues`, `matchCsvHeader`, `findCsvProblems`
    - **Dotenv:** `updateDotenv`
    - **Subtitles:** `parseSubtitles`, `formatSubtitles`
- **Out:** data-format/T-002; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/data-format/**`
- `docs/brain/modules/data-format/` and `docs/project/data-format/`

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
- [✔] The manual in `docs/project/data-format/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `detectDelimiter`, `castCsvValues`, `matchCsvHeader`, `findCsvProblems`, `updateDotenv`, `parseSubtitles` and `formatSubtitles`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Built in place of the plan, or beside it:

- `matchCsvHeader` replaces `checkCsvHeader` and `renameCsvColumns`: an import needs to know which column is where, and reading a cell by that index renames it without a second pass over the rows.
- `castCsvValues` also reads a cell by itself when no column type is given, only where the text clearly is a value.

Left out:

- `getCsvColumns`: `formatCsv` already writes the union of keys as the header, so a caller seldom needs the list.

[Q-001](./README.md#open-questions) keeps its default: `parseCsv` gives text.
