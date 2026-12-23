---
id: sse
type: module
code: [packages/sse/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">📡 SSE 📡</h1>

<h3 align="center">Reads, writes and serves server-sent events, and keeps a fetch event stream open with reconnects.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **8 functions and a set of headers, version 1.0.0, not published.** The package's own README lists every export, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/sse`](../../../project/sse/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers read a server-sent event stream from any `fetch` response, write one from a server, and reconnect after a drop.

1. `parseServerSentEvents` and `createServerSentEventParser` follow the HTML standard for `text/event-stream`: every line end, a leading byte order mark, comment lines, multi-line `data`, `event`, `id` and `retry`.
2. The events are the same however the bytes are split into pieces, including a split inside a multi-byte character or between CR and LF. One event is at most `maximumEventSize` characters.
3. `readServerSentEvents` yields events from a `Response`, a stream or an async iterable, stops when its `signal` aborts, and cancels the body when the consumer stops early. A response that is not an event stream is a clear error.
4. `formatServerSentEvent` writes an event that a standard `EventSource` reads back unchanged, except that line ends in `data` become `\n`, and refuses line breaks in `event` and `id`. `createServerSentEventWriter` and `SERVER_SENT_EVENT_HEADERS` serve a server without a web `Response`.
5. `createServerSentEventResponse` returns a `Response` with the right headers, sends keep-alive comments at an interval, and closes the source when the client disconnects.
6. `createServerSentEventChannel` sends each published event to every subscriber, replays what a client with a `Last-Event-ID` missed, and drops a subscriber that falls too far behind. It lives in the memory of one process.
7. `connectServerSentEvents` reconnects with `Last-Event-ID` and the server's `retry` delay, supports POST bodies and headers, and drops a silent connection after `idleTimeout`. Reconnects are off by default for a method that is not `GET`. A status of 204 stops it, and so does every status that is not 2xx other than 408, 429, 500, 502, 503 and 504, or one the caller marks final.

Reading the text, tool calls and usage of a model's stream is the work of the [`llm`](../llm/README.md) package, on top of `readServerSentEvents` ([llm/T-001](../llm/T-001-model-streams.md), Q-002).

**Out of scope:** WebSockets, the browser's `EventSource` object, calling a model provider, the JSON shapes of model providers; a second form of the parser as a `TransformStream`; parsing the JSON inside events, which `parseJson` of the [`json`](../json/README.md) package does; a comment writer, since the response sends its own keep-alives; a check of the content type alone, since the readers make it; retry beyond reconnecting, which is the [`async`](../async/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/sse/package.json      name @sgx4u/sse-toolkit, one export ".", depends on @sgx4u/async-toolkit
packages/sse/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/sse/src/utils/        the parser, the read loop, the response check, the header checks and forms, and closing a source
packages/sse/src/types/        the event and response error types
packages/sse/src/constants/    the response headers
packages/sse/src/input-sweep.test.ts     the input sweep: every function called with awkward values on frozen input
packages/sse/src/hostile-input.test.ts   long and unusual input finishes in time
packages/sse/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/sse/README.md         what it is, install, usage, conventions and the list of exports
```

`connect-server-sent-events.server.test.ts` runs the client against a real `node:http` server.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- One parser serves the text, the piece and the stream forms.
- Bytes are decoded with a streaming `TextDecoder`, so a character split across pieces is not corrupted.
- The reconnect delay is `getBackoffDelay` of the [`async`](../async/README.md) package.
- An argument that would give a wrong result or a loop without a pause is a `RangeError`.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ sse/D-001 · The parser follows the standard, and provider formats sit on top of it</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "accept sse/D-001"

**Context.** Server-sent events are a small standard, but each model provider puts a different JSON shape inside the events, and those shapes change more often than the standard.

**Decision.** The parser and the writer know nothing about any provider. Provider shapes are read by functions of their own, where an event of an unknown kind is skipped and never an error: a provider sends many events that carry nothing a caller reads, and adds new kinds without notice. An error inside the stream is not skipped.

**Options.**

- **A standard core with provider readers beside it** — chosen: a provider change touches one function.
- **Provider formats in the `llm` package** — chosen as the place of those readers, under [product D-003](../../product.md#d-003); see Q-002.
- **No provider formats** — rejected: reading model streams is the main reason an app needs this package.

**Consequences.**

- A provider reader needs a task whenever that provider changes its stream format.
- A caller who wants the events a reader skips reads them with this package, which gives every event.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Which provider formats does the first version of the model stream readers cover?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: OpenAI-style chat completions and responses, Anthropic messages and Gemini; [llm/T-001](../llm/T-001-model-streams.md) holds the work.
- ✅ **Q-002 — Do the model stream readers belong in the [`llm`](../llm/README.md) package?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: yes. The subject is a model reply, not the event format, so `readLlmStream` and `collectLlmStream` are there ([llm/T-001](../llm/T-001-model-streams.md)) and this package has none.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                               | Depends on | Status  |
| ---------------------------------------------------------------------------------- | ---------- | ------- |
| [sse/T-001](./T-001-create-the-package.md): Create the sse package with its parser | —          | ✅ done |
| [sse/T-002](./T-002-writing.md): Add writing events                                | sse/T-001  | ✅ done |
| [sse/T-003](./T-003-client.md): Add a client that reconnects                       | sse/T-001  | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/sse`](../../../project/sse/README.md) that describe this module
