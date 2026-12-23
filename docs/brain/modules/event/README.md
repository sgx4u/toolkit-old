---
id: event
type: module
code: [packages/event/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">📣 Event 📣</h1>

<h3 align="center">A typed event emitter, observable values, a small store, undo history and a flat state machine.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **11 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/event`](../../../project/event/README.md).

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

Callers let parts of an app talk without importing each other: emit typed events, watch a value change, keep shared state in a small store, and model a flow as a state machine.

1. `createEventEmitter` checks event names and payloads at compile time; `on`, `once` and `onAny` return an unsubscribe function, and a listener added or removed during an emit does not disturb that emit.
2. A listener that throws does not stop the other listeners; the error goes to `onError`, or is thrown again after all listeners ran. A rejected promise of a listener goes to `onError`, and without one it stays unhandled.
3. `emitAsync` awaits listeners in series or in parallel, and `waitFor` resolves with the next payload or rejects when its signal aborts.
4. `listenOnce` resolves with the next event of an `EventTarget`, and `iterateEvents` reads the events of an emitter or an `EventTarget` in a `for await` loop, with a limit on unread events and a stated rule for which one is dropped.
5. `createObservableValue` notifies subscribers only when the value changes by `isEqual`, `createComputedValue` recomputes only when a source changed, `createSelector` memoizes derived data, and `batchUpdates` notifies once for several changes.
6. `createStore` has `getState`, `setState`, `subscribe`, `select` and `reset`, and works with React's `useSyncExternalStore` without an adapter.
7. `createHistory` is an observable value with undo, redo, a limit on the steps and grouped changes.
8. `createStateMachine` moves only along declared transitions, runs guards and actions in a fixed order, and ignores an event the current state does not handle; `getNextState` computes the same transition as a pure function.
9. Stores, observable values, computed values, histories and state machines have `waitFor`, which resolves with the first value that passes a test.

**Out of scope:** nested and parallel states, actors and persistence (use XState), streams and operators (use RxJS), messages between tabs or processes, React hooks. Also left out: event names matching patterns, which `onAny` with a test covers; removing an `EventTarget` listener, which the `signal` of `addEventListener` does; a typed `EventTarget`, where the emitter is the typed way; collecting clean-up functions, which `DisposableStack` does; checking a machine definition or listing the events of a state, which the types and `can` cover. Saving a store to storage is planned in [event/T-004](./T-004-persist-a-store.md).
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/event/package.json      name @sgx4u/event-toolkit, one export ".", scripts
packages/event/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/event/src/utils/        the listener calls and errors, the change queue, held values, waiting, limits and transitions
packages/event/src/types/        the listener and state machine types that several functions share
packages/event/src/input-sweep.test.ts   the input sweep: every export called with awkward values
packages/event/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/event/README.md         what it is, install, usage, conventions and the list of exports
```

One entry point, `@sgx4u/event-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No runtime dependency, and nothing touches the DOM beyond the standard `EventTarget`.
- Listeners run in the order they were added, on a copy of the list taken when the emit started.
- Every subscribe-style function returns an unsubscribe function; none needs a `this`.
- The error of every listener is handled through `utils/listener.util.ts`, and every change of a held value goes through `utils/channel.util.ts`, which queues it, so `batchUpdates` covers all of them.
- Types are the contract: no run-time check of a typed argument. A `RangeError` says that a limit is not a positive integer or `Infinity`, and no function mutates its input.
- Every export has one sweep in `src/input-sweep.test.ts`.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ event/D-001 · The package is a typed emitter, a store and a flat state machine</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** Events, shared state and state machines are each a small tool, and each has a large library that does much more.

**Decision.** The package has a typed emitter, observable values with a store, and a flat state machine with guards, actions and context. It stops there: no nested states, no actors, no operators.

**Options.**

- **Three small tools in one package** — chosen: they share the subscribe and unsubscribe helpers, and a bundler keeps only the one an app imports.
- **Three packages** — rejected: [product D-003](../../product.md#d-003) would allow it, but the three are one subject, telling listeners about a change, and share their code.
- **Wrap XState or RxJS** — rejected: a large dependency for a small job.

**Consequences.**

- A flow that needs nested or parallel states uses XState. The manual says where the line is.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should an emitter throw listener errors again by default?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: yes, after every listener ran, as one error (an `AggregateError` for several), unless `onError` is given.
- ✅ **Q-002 — Should the package have `persistStore`?** Raised 2026-12-23. It would load a store from a storage with `getItem`, `setItem` and `removeItem`, save its changes, and handle a version, a migration, the fields to keep and damaged data. The Goal's "persistence" exclusion reads as being about state machines. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Yes, in this package, with the storage passed in; [event/T-004](./T-004-persist-a-store.md) builds it.
- ✅ **Q-003 — What should `emit` or a change do with a rejected promise of a listener when there is no `onError`?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: nothing, so it stays unhandled, which ends a Node process. The other choice is to log it and go on.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                    | Depends on  | Status   |
| --------------------------------------------------------------------------------------- | ----------- | -------- |
| [event/T-001](./T-001-create-the-package.md): Create the event package with its emitter | —           | ✅ done  |
| [event/T-002](./T-002-store.md): Add observable values and a store                      | event/T-001 | ✅ done  |
| [event/T-003](./T-003-state-machine.md): Add a flat state machine                       | event/T-001 | ✅ done  |
| [event/T-004](./T-004-persist-a-store.md): Save a store to storage                      | —           | 🟢 ready |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/event`](../../../project/event/README.md) that describe this module
