<div align="center">
<h1 align="center">⚙️ How @sgx4u/sse-toolkit Works ⚙️</h1>

<h3 align="center">Reading, serving and reconnecting, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [What an event is](#events)
- [Reading a response](#reading)
- [Serving events](#serving)
- [Coming back](#channel)
- [Staying connected](#client)
- [Servers without a web Response](#node)

<br />

<h2 id="events">📨 What an event is</h2>

An event has `data`, a name (`event`, `"message"` when none is given) and the last `id` the stream sent. It ends at a blank line, so what a stream ends without closing is dropped. The parser follows the HTML standard, and the events are the same however the bytes are cut into pieces.

```ts
import {
    formatServerSentEvent,
    parseServerSentEvents,
} from "@sgx4u/sse-toolkit";

formatServerSentEvent({ event: "add", id: "7", data: "a\r\nb" });
// "event: add\nid: 7\ndata: a\ndata: b\n\n"

parseServerSentEvents("event: add\ndata: 1\ndata: 2\n\n");
// [{ event: "add", data: "1\n2", id: "" }]
```

Line ends inside `data` come back as `\n`. One event may hold 10,000,000 characters, or what `maximumEventSize` says, so a server that never ends an event cannot fill the memory.

<br />

<h2 id="reading">📖 Reading a response</h2>

`readServerSentEvents` reads a `Response`, a stream or an async iterable. A response that is not a 2xx `text/event-stream` throws an error named `ServerSentEventResponseError`, which holds the status and the response.

```ts
import { readServerSentEvents } from "@sgx4u/sse-toolkit";

const response = await fetch(url, { method: "POST", body, signal });
for await (const { data } of readServerSentEvents({
    source: response,
    signal,
})) {
    if (data === "[DONE]") break;
    console.log(data);
}
```

Leaving the loop cancels the request's body.

<br />

<h2 id="serving">📤 Serving events</h2>

`createServerSentEventResponse` takes an iterable, an async iterable or a stream of events. It sends a comment after 15 quiet seconds, reads the next event only when the client has room, and closes the source when the client goes away. An async generator that is waiting closes when its wait ends, so give your own waits the request's signal.

```ts
import { createServerSentEventResponse } from "@sgx4u/sse-toolkit";

export function GET(request: Request): Response {
    return createServerSentEventResponse({
        events: watchJobs(request.signal),
        signal: request.signal,
    });
}
```

<br />

<h2 id="channel">🔁 Coming back</h2>

`createServerSentEventChannel` keeps the last 100 events. A subscriber with a `lastEventId` first gets what came after it. When that id is no longer kept, it gets all that is kept and `hasMissedEvents` is true. Without a `lastEventId` it gets only new events; pass `""` to get everything kept, such as a reply that is still being written when a page reloads.

A subscriber that falls more than 1000 events behind gets an error. Its connection breaks, the client reconnects and reads the rest from the history. The channel lives in one process, so with several servers a client has to come back to the same one.

<br />

<h2 id="client">🔌 Staying connected</h2>

`connectServerSentEvents` is `fetch` with a loop around it.

- A network error, a silent connection (`idleTimeout`), a status of 408, 429, 500, 502, 503 or 504, and a stream the server closes all lead to a reconnect.
- The wait is the server's `retry:` time, or about `baseDelay`, and doubles while it keeps failing.
- A status of 204 ends the loop. Other statuses and a response that is not an event stream end it with an error.
- Reconnects are off for any method but `GET`, because sending a request again can repeat paid or unsafe work. `isReconnectEnabled` changes that.

Because a `GET` reconnects after the server closes the stream, leave the loop on your last event, or answer 204 when there is nothing more.

<br />

<h2 id="node">🧱 Servers without a web Response</h2>

Express and NestJS give you a Node response. Set the headers and pipe the events through the writer. This sends no keep-alives.

```ts
import { Readable } from "node:stream";
import {
    createServerSentEventWriter,
    SERVER_SENT_EVENT_HEADERS,
} from "@sgx4u/sse-toolkit";

response.writeHead(200, SERVER_SENT_EVENT_HEADERS);
Readable.fromWeb(events.pipeThrough(createServerSentEventWriter())).pipe(
    response,
);
```

<br />

<p align="center">
    <a href="./01-what-it-is.md"><b>← What it is</b></a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
