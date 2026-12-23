<div align="center">
<h1 align="center">⚙️ @sgx4u/sse-toolkit ⚙️</h1>

<h3 align="center">Reads, writes and serves server-sent events, and keeps a fetch event stream open with reconnects.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/sse-toolkit` is 8 functions and a set of response headers for [server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html): parse a `text/event-stream`, write one, serve it as a `Response`, send one set of events to many clients, and keep a stream open with `fetch`, reconnecting when it breaks. Every export is a named export of one entry point, so a bundler keeps only the ones you import. The only dependency is [`@sgx4u/async-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/async).

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/sse-toolkit       # pnpm
npm install @sgx4u/sse-toolkit    # npm
yarn add @sgx4u/sse-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

A server that sends events, and gives a client that comes back what it missed:

```ts
import {
    createServerSentEventChannel,
    createServerSentEventResponse,
} from "@sgx4u/sse-toolkit";
import type { ServerSentEventInputType } from "@sgx4u/sse-toolkit";

const channel = createServerSentEventChannel();

function handleRequest(request: Request): Response {
    const events = channel.subscribe({
        lastEventId: request.headers.get("last-event-id") ?? undefined,
        signal: request.signal,
    });
    return createServerSentEventResponse({
        // Events the client missed may be gone: tell it to load them again.
        events: events.hasMissedEvents ? resetFirst(events) : events,
        signal: request.signal,
        onError: (error) => console.error(error),
    });
}

async function* resetFirst(
    events: AsyncIterable<ServerSentEventInputType>,
): AsyncGenerator<ServerSentEventInputType> {
    yield { event: "reset", data: "" };
    yield* events;
}

channel.publish({ event: "price", data: JSON.stringify({ total: 42 }) });
```

A client that stays connected:

```ts
import { connectServerSentEvents } from "@sgx4u/sse-toolkit";

for await (const { event, data } of connectServerSentEvents({
    url: "https://api.example.com/events",
    headers: { authorization: `Bearer ${token}` },
    idleTimeout: 45_000,
})) {
    console.log(event, data);
}
```

The answer of a `POST`, read once:

```ts
import { readServerSentEvents } from "@sgx4u/sse-toolkit";

const response = await fetch(url, { method: "POST", body });
for await (const { data } of readServerSentEvents({ source: response })) {
    console.log(data);
}
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **The standard decides what is an event.** An event ends at a blank line, so what a stream ends without closing is dropped. `flush` of the parser gives it to you if your server needs that.
- **Line ends in data become `\n`.** A CR LF or a CR that you send comes back as `\n`.
- **Reconnects are on for `GET` only.** Sending another request again can repeat paid or unsafe work, so you turn it on with `isReconnectEnabled`.
- **A response that is not an event stream is an error.** The error carries the status and the response, so you can read what the server said.
- **A wrong argument throws.** A number or option out of range is a `RangeError`. A header, method or address that cannot be sent is a `TypeError`.
- **One event has a size limit.** The piece parser, the reader and the client hold at most 10,000,000 characters for one event, or `maximumEventSize`. `parseServerSentEvents` takes a text that is already in memory and has no limit.
- **A channel needs a different id for each event.** It makes them when you give none.
- **Nothing is mutated.** No function changes its input.

<br />

<h2 id="functions">📘 Functions</h2>

Every export links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/FUNCTIONS.md) lists all 9 exports, 8 functions and `SERVER_SENT_EVENT_HEADERS`, in one table; `pnpm functions` writes it and these lines.

<h3 id="reading">Reading</h3>

Turn a stream of text or bytes into events.

- [`parseServerSentEvents`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/parse-server-sent-events/parse-server-sent-events.ts) — Parses a whole `text/event-stream` text into its events.
- [`createServerSentEventParser`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/create-server-sent-event-parser/create-server-sent-event-parser.ts) — Makes a parser for a `text/event-stream` that arrives in pieces.
- [`readServerSentEvents`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/read-server-sent-events/read-server-sent-events.ts) — Reads the events of a response or a stream, one at a time.

<h3 id="writing">Writing and serving</h3>

Send events from a server.

- [`formatServerSentEvent`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/format-server-sent-event/format-server-sent-event.ts) — Writes one event as `text/event-stream` text, with the blank line that ends it.
- [`createServerSentEventResponse`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/create-server-sent-event-response/create-server-sent-event-response.ts) — Makes a `Response` that streams events to the client.
- [`createServerSentEventChannel`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/create-server-sent-event-channel/create-server-sent-event-channel.ts) — Makes a channel that sends each published event to every subscriber, and gives a client that comes back what it missed.
- [`createServerSentEventWriter`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/create-server-sent-event-writer/create-server-sent-event-writer.ts) — Makes a `TransformStream` that turns events into the bytes of an event stream.
- [`SERVER_SENT_EVENT_HEADERS`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/constants/server-sent-event-headers.constant.ts) — The response headers an event stream needs.

<h3 id="client">Client</h3>

Open a stream and keep it open.

- [`connectServerSentEvents`](https://github.com/sgx4u/toolkit/blob/release/sse-toolkit/v1/packages/sse/src/connect-server-sent-events/connect-server-sent-events.ts) — Opens an event stream with `fetch`, yields its events, and reconnects when the connection ends.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
