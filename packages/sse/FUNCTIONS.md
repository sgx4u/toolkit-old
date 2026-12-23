# Function reference

Every function `@sgx4u/sse-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                                        | What it does                                                                                                            |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [`SERVER_SENT_EVENT_HEADERS`](./src/constants/server-sent-event-headers.constant.ts)                            | The response headers an event stream needs.                                                                             |
| [`connectServerSentEvents`](./src/connect-server-sent-events/connect-server-sent-events.ts)                     | Opens an event stream with `fetch`, yields its events, and reconnects when the connection ends.                         |
| [`createServerSentEventChannel`](./src/create-server-sent-event-channel/create-server-sent-event-channel.ts)    | Makes a channel that sends each published event to every subscriber, and gives a client that comes back what it missed. |
| [`createServerSentEventParser`](./src/create-server-sent-event-parser/create-server-sent-event-parser.ts)       | Makes a parser for a `text/event-stream` that arrives in pieces.                                                        |
| [`createServerSentEventResponse`](./src/create-server-sent-event-response/create-server-sent-event-response.ts) | Makes a `Response` that streams events to the client.                                                                   |
| [`createServerSentEventWriter`](./src/create-server-sent-event-writer/create-server-sent-event-writer.ts)       | Makes a `TransformStream` that turns events into the bytes of an event stream.                                          |
| [`formatServerSentEvent`](./src/format-server-sent-event/format-server-sent-event.ts)                           | Writes one event as `text/event-stream` text, with the blank line that ends it.                                         |
| [`parseServerSentEvents`](./src/parse-server-sent-events/parse-server-sent-events.ts)                           | Parses a whole `text/event-stream` text into its events.                                                                |
| [`readServerSentEvents`](./src/read-server-sent-events/read-server-sent-events.ts)                              | Reads the events of a response or a stream, one at a time.                                                              |
