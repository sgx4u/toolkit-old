<div align="center">
<h1 align="center">📣 What @sgx4u/event-toolkit Is 📣</h1>

<h3 align="center">A typed event emitter, observable values, a small store, undo history and a flat state machine.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/event-toolkit` is a set of 11 functions that let parts of an app talk without importing each other. They send typed events, watch a value change, keep shared state and model a flow. It runs in a browser and in Node, and has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Send events whose names and payloads TypeScript checks
- Wait for the next event, or read events in a `for await` loop
- Watch one value, or a value worked out from several
- Keep a cart, filters or a session in a store that React can read
- Undo and redo changes in an editor or a form
- Allow only the steps a flow declares, such as `idle`, `loading` and `done`

It has no states inside states and no actors (use XState), no stream operators (use RxJS), no messages between tabs or processes, no React hooks, and it does not save state to storage. It also leaves out what a few lines of the platform do:

- Removing an `EventTarget` listener: `addEventListener` takes a `signal`
- A typed `EventTarget`: `createEventEmitter` is the typed way
- Collecting clean-up functions: `DisposableStack` does that where the engine has it
- Event names that match patterns: `onAny` with your own test does it

The [Functions section of the package README](../../../packages/event/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
