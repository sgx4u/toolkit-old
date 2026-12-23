---
id: yaml/T-001
title: "Create the yaml package with a reader and a writer"
type: task
status: done
depends_on: []
links:
    - brain/modules/yaml/README.md
    - brain/product.md
branch: feat/yaml-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Create the yaml package with a reader and a writer ✅</h1>

<h3 align="center">`@sgx4u/yaml-toolkit` reads and writes YAML.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/YAML-db2777?style=for-the-badge&labelColor=353535" alt="Module yaml" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the exports under **Scope**, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - Create `packages/yaml` with `pnpm exec turbo gen package`, and add it wherever the packages are listed.
    - `parseYaml`, `parseYamlDocuments`, `formatYaml`
- **Out:** TOML, editing that keeps comments, other packages, publishing and a changeset.

<br />

<h2 id="files">📁 Files</h2>

- `packages/yaml/**`
- `docs/brain/modules/yaml/` and `docs/project/yaml/`
- `docs/brain/README.md`, `docs/brain/product.md`, `docs/project/README.md` and `docs/glossary.md`
- `pnpm-lock.yaml`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees.
- [✔] The cases of the YAML test suite that are in the tests give the suite's value or a refusal, and its invalid cases are refused.
- [✔] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual written in `docs/project/yaml/`, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

- 2026-12-23: built the reader and the writer, ran the YAML test suite and compared with the `yaml` package on real files and random values.

<br />

<h2 id="handoff">🤝 Handoff</h2>

- The package was not planned; the Owner asked for it with `parseYaml` and `formatYaml`. `parseYamlDocuments` was added for files of several manifests.
- `<<` is off by default, because YAML 1.2 reads it as an ordinary key.
- Where the `yaml` npm package differs, the reader follows the specification and the test suite: a lone CR is a line break, and a `\` at a line end before an empty line keeps one line break.
