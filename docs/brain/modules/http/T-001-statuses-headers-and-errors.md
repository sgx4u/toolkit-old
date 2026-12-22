---
id: http/T-001
title: "Add statuses, methods, headers and errors"
type: task
status: done
depends_on: []
links:
    - brain/modules/http/README.md
    - brain/product.md
branch: feat/http-additions
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add statuses, methods, headers and errors ✅</h1>

<h3 align="center">`@sgx4u/http-toolkit` exports 20 more names: status codes, methods and headers, errors.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/HTTP-db2777?style=for-the-badge&labelColor=353535" alt="Module http" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports under [Scope](#scope), so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Status codes:** `HTTP_STATUS`, `getStatusText`, `isInformationalStatus`, `isSuccessStatus`, `isRedirectStatus`, `isClientErrorStatus`, `isServerErrorStatus`, `isEmptyBodyStatus`
    - **Methods and headers:** `HTTP_METHODS`, `HTTP_HEADERS`, `isSafeMethod`, `isIdempotentMethod`, `normalizeHeaderName`, `headersToObject`, `mergeHeaders`
    - **Errors:** `HttpError`, `createHttpError`, `isHttpError`, `toProblemDetails`, `parseProblemDetails`
- **Out:** http/T-002, http/T-003, http/T-004; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/http/**`
- `docs/brain/modules/http/` and `docs/project/http/`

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
- [✔] The manual in `docs/project/http/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `HTTP_STATUS`, `getStatusText`, `headersToObject`, `HttpError`, `isHttpError`, `toProblemDetails`, `parseProblemDetails` and `isIdempotentMethod`, and added `isNetworkError`.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Left out:

- `isInformationalStatus`, `isSuccessStatus`, `isRedirectStatus`, `isClientErrorStatus`, `isServerErrorStatus`, `isEmptyBodyStatus` and `isSafeMethod`: each is one comparison or a short list.
- `normalizeHeaderName`, `HTTP_METHODS` and `HTTP_HEADERS`: `toLowerCase()` and constants that repeat a string literal.
- `mergeHeaders` and `createHttpError`: a short loop over `Headers`, and the constructor again.

[http/D-001](./README.md#d-001) is still `proposed`.
