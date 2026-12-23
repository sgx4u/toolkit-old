---
id: xml/T-001
title: "Create the XML package"
type: task
status: done
depends_on: []
links:
    - brain/modules/xml/README.md
    - brain/product.md
branch: feat/xml-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the XML package ✅</h1>

<h3 align="center">`@sgx4u/xml-toolkit` reads, searches and writes XML.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/XML-db2777?style=for-the-badge&labelColor=353535" alt="Module xml" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build `parseXml`, `findXmlElements` and `formatXml` as the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:** `packages/xml`, its three functions, and its place wherever the packages are listed.
- **Out:** what the module's Goal names as out of scope; publishing and a changeset.

<br />

<h2 id="files">📁 Files</h2>

- `packages/xml/**`
- `docs/brain/modules/xml/` and `docs/project/xml/`
- `docs/brain/README.md`, `docs/brain/product.md`, `docs/project/README.md` and `docs/glossary.md`
- `pnpm-lock.yaml`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] The three functions exist with JSDoc and tests that assert what a caller sees, real RSS, Atom, sitemap and S3 documents included.
- [✔] No entity of a DOCTYPE is expanded, and hostile text neither crashes nor takes quadratic time.
- [✔] A written tree reads back as the same tree, and a tree XML cannot hold is a `RangeError`.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status, the module README and the manual
- [✔] Generated blocks refreshed with `pnpm tasks`
- [✔] Glossary

<br />

<h2 id="progress">📈 Progress</h2>

- 2026-12-23 — Built on `feat/xml-toolkit`. Checked outside the repository against the XML 1.0 cases of the W3C conformance suite (20130923) that have no DOCTYPE, and against `fast-xml-parser` on 20,000 generated documents.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Of the suite's cases without a DOCTYPE, the ones read although the suite calls them not well formed break a namespace rule or give a byte encoding that disagrees with the declaration. Both are out of scope: namespaces are not resolved, and `parseXml` takes text that is already decoded. A DOCTYPE is skipped, not checked, so an error inside one is not reported.
