<div align="center">
<h1 align="center">📡 What @sgx4u/sse-toolkit Is 📡</h1>

<h3 align="center">Reads, writes and serves server-sent events, and keeps a fetch event stream open with reconnects.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

Server-sent events are a response that stays open and sends one event after another. `@sgx4u/sse-toolkit` is 8 functions and a set of headers for both ends of it. Its only dependency is `@sgx4u/async-toolkit`.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Read the events of a `fetch` answer, such as a `POST` that streams
- Send events from a server as a web `Response`, with keep-alives
- Send one set of events to many clients, and give a client that comes back what it missed
- Stay connected to a stream with your own headers, and reconnect when it breaks
- Parse a stream that arrives in pieces, or write one by hand

It leaves out WebSockets and the browser's `EventSource` object. It does not parse the JSON inside an event, which `parseJson` of `@sgx4u/json-toolkit` does, and it knows nothing about model providers. It has no `TransformStream` form of the parser and no function to write a comment line.

The [Functions section of the package README](../../../packages/sse/README.md#functions) lists every export.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
