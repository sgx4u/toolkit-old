---
id: sse
type: module
code: [packages/sse/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">📡 SSE 📡</h1>

<h3 align="center">Reads and writes server-sent events, reconnects, and reads model streams.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/sse` does not exist. This page is the plan for `@sgx4u/sse-toolkit`: what it must do, its 18 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Planned exports](#planned-exports)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers read a server-sent event stream from any `fetch` response, write one from a server, reconnect after a drop, and read the text of a model's stream without parsing it by hand.

1. The parser follows the HTML standard for `text/event-stream`: every line end, a leading byte order mark, comment lines, multi-line `data`, `event`, `id` and `retry`.
2. The events are the same however the bytes are split into chunks, including a split inside a multi-byte character or between CR and LF.
3. `readServerSentEvents` yields events from a `Response` or a stream, stops when its `signal` aborts, and cancels the body when the consumer stops early.
4. `formatServerSentEvent` writes an event that a standard `EventSource` reads back unchanged, and refuses line breaks in `event` and `id`.
5. `createServerSentEventResponse` returns a `Response` with the right headers, sends keep-alive comments at an interval, and stops the source when the client disconnects.
6. `connectServerSentEvents` reconnects with `Last-Event-ID` and the server's `retry` delay, supports POST bodies and headers, and stops for good on a status the caller marks final.
7. `readLlmStream` yields text, tool-call and usage deltas in one shape from OpenAI-style, Anthropic and Gemini streams, and ends at the provider's end marker.

**Out of scope:** WebSockets, the browser's `EventSource` object, calling a model provider; repairing the JSON inside events, which is the [`json`](../json/README.md) package's; retry beyond reconnecting, which is the [`async`](../async/README.md) package's.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

18 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="parsing">🔹 Parsing</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                        | What it does                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `parseServerSentEvents`       | Parses a whole text into events.                                              |
| `createServerSentEventParser` | A parser fed chunk by chunk, with `feed`, `flush` and `reset`.                |
| `createServerSentEventStream` | A `TransformStream` from bytes or text to events.                             |
| `readServerSentEvents`        | An async iterator of events over a `Response`, a stream or an async iterable. |
| `parseEventData`              | Parses an event's `data` as JSON and returns `undefined` when it is not JSON. |

<h3 id="writing">🔹 Writing</h3>

Built by [T-002](./T-002-writing.md).

| Export                          | What it does                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------- |
| `formatServerSentEvent`         | Writes one event from `data`, `event`, `id` and `retry`.                         |
| `formatServerSentComment`       | Writes a comment line, used as a keep-alive.                                     |
| `createServerSentEventWriter`   | A `TransformStream` from events to encoded bytes.                                |
| `createServerSentEventResponse` | Returns a `Response` that streams an async iterable of events, with a heartbeat. |
| `SERVER_SENT_EVENT_HEADERS`     | The response headers a stream needs.                                             |

<h3 id="client">🔹 Client</h3>

Built by [T-003](./T-003-client.md).

| Export                      | What it does                                                                     |
| --------------------------- | -------------------------------------------------------------------------------- |
| `connectServerSentEvents`   | Opens a stream with `fetch`, yields events, and reconnects with `Last-Event-ID`. |
| `isServerSentEventResponse` | True when a response has the event-stream content type.                          |

<h3 id="llm-streams">🔹 LLM streams</h3>

Built by [T-004](./T-004-model-streams.md).

| Export                      | What it does                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| `readLlmStream`             | Yields normalized deltas (`text`, `toolCall`, `usage`, `done`) for a named provider format. |
| `collectLlmStream`          | Reads a whole stream and returns the full text, tool calls and usage.                       |
| `parseOpenAiStreamEvent`    | Normalizes one OpenAI-style chat or responses event.                                        |
| `parseAnthropicStreamEvent` | Normalizes one Anthropic messages event.                                                    |
| `parseGeminiStreamEvent`    | Normalizes one Gemini event.                                                                |
| `isDoneEvent`               | True for a provider's end marker, such as `[DONE]`.                                         |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/sse/    not created yet; sse/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/sse-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- One parser serves the text, the chunk and the stream forms.
- Bytes are decoded with a streaming `TextDecoder`, so a character split across chunks is not corrupted.
- The model stream readers never throw on an unknown event type; they pass it through as `{ type: "unknown", raw }`, because providers add events.
- The reconnect delay is `getBackoffDelay` of the [`async`](../async/README.md) package.
- Check each provider's current streaming documentation while writing its reader, and link the page in the JSDoc.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ sse/D-001 · The parser follows the standard, and provider formats sit on top of it</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** Server-sent events are a small standard, but each model provider puts a different JSON shape inside the events, and those shapes change more often than the standard.

**Decision.** The parser and the writer know nothing about any provider. Provider shapes are read by functions of their own, where an unknown event is passed through and never an error.

**Options.**

- **A standard core with provider readers beside it** — preferred: a provider change touches one function.
- **Provider formats in the `llm` package** — possible under [product D-003](../../product.md#d-003); see Q-002.
- **No provider formats** — reading model streams is the main reason an app needs this package.

**Consequences.**

- A provider reader needs a task whenever that provider changes its stream format.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Which provider formats does the first version cover?** Raised 2026-12-23. Default applied: OpenAI-style chat completions and responses, Anthropic messages and Gemini; others are new tasks.
- 🟠 **Q-002 — Do the model stream readers belong in the [`llm`](../llm/README.md) package?** Raised 2026-12-23. Default applied: they stay in this plan until the Owner chooses.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                               | Depends on | Status   |
| ---------------------------------------------------------------------------------- | ---------- | -------- |
| [sse/T-001](./T-001-create-the-package.md): Create the sse package with its parser | —          | 🟢 ready |
| [sse/T-002](./T-002-writing.md): Add writing events                                | sse/T-001  | ⬜ todo  |
| [sse/T-003](./T-003-client.md): Add a client that reconnects                       | sse/T-001  | ⬜ todo  |
| [sse/T-004](./T-004-model-streams.md): Add model stream readers                    | sse/T-001  | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; sse/T-001 writes `docs/project/sse/`
