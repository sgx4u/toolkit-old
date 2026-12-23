---
id: prompt/T-004
title: "Add untrusted text and tagged output"
type: task
status: done
depends_on: [prompt/T-001]
links:
    - brain/modules/prompt/README.md
    - brain/product.md
branch: feat/prompt-toolkit
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add untrusted text and tagged output ✅</h1>

<h3 align="center">`@sgx4u/prompt-toolkit` exports untrusted text and output.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--004-0d9488?style=for-the-badge&labelColor=353535" alt="T-004" />
    <img src="https://img.shields.io/badge/PROMPT-db2777?style=for-the-badge&labelColor=353535" alt="Module prompt" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Build the untrusted text and output exports, so that they do what the module's [Goal](./README.md#goal) says.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - **Untrusted text and output:** `wrapUntrustedText`, `formatDocuments`, `escapePromptDelimiters`, `createBoundary`, `formatJsonInstructions`, `parseTaggedOutput`, `parseChoice`, `stripReasoningBlocks`
- **Out:** prompt/T-001, prompt/T-002, prompt/T-003; other packages, publishing and a changeset. An export that is needed but not planned becomes a new task or an open question, not extra code.

<br />

<h2 id="files">📁 Files</h2>

- `packages/prompt/**`
- `docs/brain/modules/prompt/` and `docs/project/prompt/`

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
- [✔] The manual in `docs/project/prompt/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written.
- 2026-12-23 — Built on `feat/prompt-toolkit`; `pnpm check` passes.

<br />

<h2 id="handoff">🤝 Handoff</h2>

`createBoundary` is left out: wrapped text cannot close its tag, so a random name adds nothing. `formatJsonInstructions` is left out: it is one sentence, and providers have structured output. `createTaggedOutputStream` and `parseCitations` are built as well: replies stream, and nothing read back the numbers `formatDocuments` writes.

[prompt/D-001](./README.md#d-001) is accepted, and the [open questions](./README.md#open-questions) are answered with the defaults the code has.
