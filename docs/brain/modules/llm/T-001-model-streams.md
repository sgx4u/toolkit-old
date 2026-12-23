---
id: llm/T-001
title: "Add model stream readers"
type: task
status: done
depends_on: [sse/T-001]
links:
    - brain/modules/llm/README.md
    - brain/modules/sse/README.md
    - brain/product.md
branch: feat/llm-additions
created: 2026-12-23
updated: 2026-12-23
---

<div align="center">
<h1 align="center">✅ Add model stream readers ✅</h1>

<h3 align="center">`@sgx4u/llm-toolkit` reads the streamed reply of a model.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/T--001-0d9488?style=for-the-badge&labelColor=353535" alt="T-001" />
    <img src="https://img.shields.io/badge/LLM-db2777?style=for-the-badge&labelColor=353535" alt="Module llm" />
    <img src="https://img.shields.io/badge/STATUS_-_DONE-16a34a?style=for-the-badge&labelColor=353535" alt="Status: done" />
</p>
</div>

<br />

<h2 id="goal">🎯 Goal</h2>

Callers read the text, tool calls and usage of an OpenAI-style, Anthropic or Gemini stream in one shape, without parsing it by hand.

<br />

<h2 id="scope">📦 Scope</h2>

- **In:**
    - `readLlmStream` and `collectLlmStream` in `packages/llm`, built on `readServerSentEvents` of `@sgx4u/sse-toolkit`. Each provider's event reader is private: tool-call arguments arrive in pieces, so one event alone cannot be read.
    - Deltas for text, reasoning, tool calls, usage, the finish reason (complete or cut off) and errors, since a provider can send an error event after status 200.
    - An unknown event type is skipped and never throws.
    - End markers differ: `[DONE]` for OpenAI chat completions, `message_stop` for Anthropic, and a Gemini stream just ends. A stream that ends with no marker or finish reason is reported as cut off.
    - Check each provider's current streaming documentation while writing its reader, and link the page in the JSDoc.
- **Out:** `parseOpenAiStreamEvent`, `parseAnthropicStreamEvent`, `parseGeminiStreamEvent` and `isDoneEvent` as exports; other packages, publishing and a changeset.

<br />

<h2 id="files">📁 Files</h2>

- `packages/llm/**`
- `docs/brain/modules/llm/` and `docs/project/llm/`

<br />

<h2 id="acceptance">☑️ Acceptance</h2>

Tick each box only when a test or check proves it.

- [✔] Every export under **Scope** exists with JSDoc and tests that assert what a caller sees, or **Handoff** says why it was left out.
- [✔] The rules of the [module README](./README.md) and the Scope above for this work hold for the code.
- [✔] Every export is in the package's input sweep, and no input its types allow crashes or hangs it.
- [✔] `pnpm tasks`, then `pnpm check`, pass.

<br />

<h2 id="docs-to-update">📝 Docs to update</h2>

- [✔] Task status set to `done` in this task's own pull request, with every proven acceptance box ticked
- [✔] The module README: **Goal**, **Code** and **Rules** say what was built
- [✔] Generated blocks refreshed with `pnpm tasks` and `pnpm functions`, never edited by hand
- [✔] The manual in `docs/project/llm/` updated, and the glossary for new terms

<br />

<h2 id="progress">📈 Progress</h2>

Newest last. One line per meaningful step: date, what happened, and links.

- 2026-12-23 — Written; not started.
- 2026-12-23 — Built `readLlmStream` and `collectLlmStream` with tests that split each provider's stream at every byte; checks pass.
- 2026-12-23 — Fixed from review: a root `$ref` is copied in for every provider, `server_timeout` reads as `"length"`, and a union branch that refuses a required `null` is left aside.

<br />

<h2 id="handoff">🤝 Handoff</h2>

Moved here from the sse plan: the subject is a model reply, not the event format ([sse Q-002](../sse/README.md#open-questions)). The package depends on `@sgx4u/sse-toolkit` with `workspace:^`. [sse Q-001](../sse/README.md#open-questions) gives the providers to cover.

- An unknown event is skipped, because the Responses API sends many events that carry nothing a caller reads. [sse/D-001](../sse/README.md#d-001), which is `proposed`, still says pass through.
- The reply and the finish part carry `turn`, the assistant turn in the provider's own shape, so a tool loop can go on. It is `undefined` rather than partial.
- The Goal of the [module](./README.md#goal) says that only most removed schema rules reach `description`; it said all of them, which the code does not do. For the Owner to confirm.
- The readers reject on an error or a cut-off stream ([llm Q-001](./README.md#open-questions)).
- The provider names are those of `readLlmResponse`: `openai` is the Responses API and `openai-chat` Chat Completions.
- The event formats were read from each provider's documentation on 2026-12-23. No call was made to a live API. The Gemini API reference does not describe an error sent inside a stream; an `error` object in a chunk is read, and any other form ends the stream as cut off.
- Not read: Vertex AI's streamed function call arguments (`partialArgs`), which reject.
