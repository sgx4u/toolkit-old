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

Line ends inside `data` come back as `\n`. In the piece parser, the reader and the client one event may hold 10,000,000 characters, or what `maximumEventSize` says, so a server that never ends an event cannot fill the memory. `parseServerSentEvents` takes a whole text and has no limit.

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

Leaving the loop, an abort or an error cancels the response's body, and a Node stream is destroyed. An async generator that is waiting closes when its wait ends.

<br />

<h2 id="serving">📤 Serving events</h2>

`createServerSentEventResponse` takes an iterable, an async iterable or a stream of events. It sends a comment after 15 quiet seconds, reads the next event only when the client has room, and closes the source when the client goes away. A stream, a Node stream too, and a channel subscription close at once. An async generator that is waiting closes when its wait ends, so give your own waits the request's signal. An error of the source breaks the response, and `onError` is told why.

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

`createServerSentEventChannel` keeps the last 1000 events. A subscriber with a `lastEventId` first gets what came after it. When that id is no longer kept, it gets all that is kept and `hasMissedEvents` is true. Give each event its own id. With a repeated id, replay starts after the oldest kept one. Without a `lastEventId` it gets only new events; pass `""` to get everything kept, such as a reply that is still being written when a page reloads.

A subscriber that falls more than 1000 events behind gets an error. Its connection breaks, the client reconnects and reads what the history still holds. When more was published than it keeps, `hasMissedEvents` is true. The channel lives in one process, so with several servers a client has to come back to the same one.

<br />

<h2 id="client">🔌 Staying connected</h2>

`connectServerSentEvents` is `fetch` with a loop around it.

- A network error, a silent connection (`idleTimeout`), a status of 408, 429, 500, 502, 503 or 504, and a stream the server closes all lead to a reconnect.
- The wait is the server's `retry:` time, or about `baseDelay` when it sent none, and grows while it keeps failing. It is never shorter than `retry:`, and at least 100 milliseconds after a connection that opened and gave no event.
- A status of 204 ends the loop. Other statuses and a response that is not an event stream end it with an error.
- A header value with a control character other than tab is an error at once. So is, with the global `fetch`, an address that is not `http:`, `https:`, `data:` or `blob:`, such as one without `http://`. What `fetch` refuses for another reason, such as a blocked port, is tried again like a lost network.
- Reconnects are off for any method but `GET`, because sending a request again can repeat paid or unsafe work. `isReconnectEnabled` changes that.

Because a `GET` reconnects after the server closes the stream, leave the loop on your last event, or answer 204 when there is nothing more.

<br />

<h2 id="node">🧱 Servers without a web Response</h2>

Express and NestJS give you a Node response. Set the headers, send them at once so that the client sees the stream open before the first event, and write each event as it comes. The events may be a channel subscription, an async generator or a list. Give the subscription, or your own waits, a signal that aborts when the response closes, so that they end when the client goes away. An event that cannot be written fails only that response. This sends no keep-alives.

```ts
import { pipeline, Readable } from "node:stream";
import {
    formatServerSentEvent,
    SERVER_SENT_EVENT_HEADERS,
} from "@sgx4u/sse-toolkit";
import type { ServerSentEventInputType } from "@sgx4u/sse-toolkit";

const controller = new AbortController();
response.on("close", () => controller.abort());
const events = channel.subscribe({
    lastEventId: request.headers["last-event-id"] as string | undefined,
    signal: controller.signal,
});

response.writeHead(200, SERVER_SENT_EVENT_HEADERS);
response.flushHeaders();
pipeline(
    Readable.from(events),
    async function* (source: AsyncIterable<ServerSentEventInputType>) {
        for await (const event of source) yield formatServerSentEvent(event);
    },
    response,
    (error) => {
        // A client that goes away is no error.
        if (error && error.code !== "ERR_STREAM_PREMATURE_CLOSE") {
            console.error(error);
        }
    },
);
```

When your events are already a web stream, `createServerSentEventWriter` turns them into bytes.

<br />

<p align="center">
    <a href="./01-what-it-is.md"><b>← What it is</b></a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
