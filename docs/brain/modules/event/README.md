---
id: event
type: module
code: [packages/event/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">📣 Event 📣</h1>

<h3 align="center">A typed event emitter, a small store and a flat state machine.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/event` does not exist. This page is the plan for `@sgx4u/event-toolkit`: what it must do, its 17 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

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

Callers let parts of an app talk without importing each other: emit typed events, watch a value change, keep shared state in a small store, and model a flow as a state machine.

1. `createEventEmitter` checks event names and payloads at compile time; `on` returns an unsubscribe function, and a listener added or removed during an emit does not disturb that emit.
2. A listener that throws does not stop the other listeners; the error goes to `onError`, or is thrown again after all listeners ran.
3. `emitAsync` awaits listeners in series or in parallel, and `waitFor` resolves with the next payload or rejects when its signal aborts.
4. `createObservableValue` notifies subscribers only when the value changes by `equals`, and `createComputedValue` recomputes only when a source changed.
5. `createStore` has `getState`, `setState`, `subscribe` and `select`, and works with React's `useSyncExternalStore` without an adapter.
6. `createStateMachine` moves only along declared transitions, runs guards and actions in a fixed order, and ignores an event the current state does not handle; `getNextState` computes the same transition as a pure function.

**Out of scope:** nested and parallel states, actors and persistence (use XState), streams and operators (use RxJS), messages between tabs or processes, React hooks.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

17 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="emitter">🔹 Emitter</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                 | What it does                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| `createEventEmitter`   | A typed emitter with `on`, `once`, `off`, `emit`, `emitAsync`, `onAny`, `waitFor`, `listenerCount` and `clear`. |
| `createTopicEmitter`   | An emitter whose event names match patterns such as `user.*`.                                                   |
| `combineUnsubscribers` | Returns one function that calls several unsubscribe functions.                                                  |
| `createDisposer`       | Collects clean-up functions and runs them once, in reverse order.                                               |

<h3 id="event-targets">🔹 Event targets</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                   | What it does                                                                 |
| ------------------------ | ---------------------------------------------------------------------------- |
| `listen`                 | Adds a listener to any `EventTarget` and returns a function that removes it. |
| `listenOnce`             | Resolves with the next event of an `EventTarget`, with a signal.             |
| `createTypedEventTarget` | An `EventTarget` whose event names and details are typed.                    |
| `toAsyncIterator`        | Yields the events of an emitter or an `EventTarget` until a signal aborts.   |

<h3 id="observable-values-and-store">🔹 Observable values and store</h3>

Built by [T-002](./T-002-store.md).

| Export                  | What it does                                                          |
| ----------------------- | --------------------------------------------------------------------- |
| `createObservableValue` | A value with `get`, `set`, `update` and `subscribe`.                  |
| `createComputedValue`   | A read-only value derived from other observable values.               |
| `createStore`           | State with `getState`, `setState`, `subscribe`, `select` and `reset`. |
| `createSelector`        | A memoized function from state to a derived value.                    |
| `batchUpdates`          | Runs several updates and notifies subscribers once.                   |

<h3 id="state-machine">🔹 State machine</h3>

Built by [T-003](./T-003-state-machine.md).

| Export                  | What it does                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `createStateMachine`    | A machine with `send`, `getState`, `getContext`, `can`, `matches` and `subscribe`. |
| `getNextState`          | Returns the state and context after an event, without running a machine.           |
| `checkStateMachine`     | Lists unknown targets, unreachable states and states with no way out.              |
| `getStateMachineEvents` | Lists the events a state handles.                                                  |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/event/    not created yet; event/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/event-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No runtime dependency, and nothing touches the DOM beyond the standard `EventTarget`.
- Listeners run in the order they were added, on a copy of the list taken when the emit started.
- Every subscribe-style function returns an unsubscribe function; none needs a `this`.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ event/D-001 · The package is a typed emitter, a store and a flat state machine</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** Events, shared state and state machines are each a small tool, and each has a large library that does much more.

**Decision.** The package has a typed emitter, observable values with a store, and a flat state machine with guards, actions and context. It stops there: no nested states, no actors, no operators.

**Options.**

- **Three small tools in one package** — preferred: they share the subscribe and unsubscribe helpers, and a bundler keeps only the one an app imports.
- **Three packages** — [product D-003](../../product.md#d-003) allows it, if the Owner sees three subjects here.
- **Wrap XState or RxJS** — a large dependency for a small job.

**Consequences.**

- A flow that needs nested or parallel states uses XState. The README says where the line is.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Should an emitter throw listener errors again by default?** Raised 2026-12-23. Default applied: yes, after every listener ran, as one error (an `AggregateError` for several), unless `onError` is given.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                    | Depends on  | Status   |
| --------------------------------------------------------------------------------------- | ----------- | -------- |
| [event/T-001](./T-001-create-the-package.md): Create the event package with its emitter | —           | 🟢 ready |
| [event/T-002](./T-002-store.md): Add observable values and a store                      | event/T-001 | ⬜ todo  |
| [event/T-003](./T-003-state-machine.md): Add a flat state machine                       | event/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; event/T-001 writes `docs/project/event/`
