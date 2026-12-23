---
id: id
type: module
code: [packages/id/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🪪 ID 🪪</h1>

<h3 align="center">Creates and reads ids: UUIDs, ULIDs, nano ids, snowflakes, prefixed ids and readable codes, from the secure random source.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **24 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/id`](../../../project/id/README.md).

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

Callers create the common kinds of identifier from a secure random source, read the time out of the time-ordered ones, and give ids a readable prefix such as `user_`.

1. `createUuidV7` returns a UUID that sorts by creation time between milliseconds, and a function from `createUuidV7Factory` also within one. `createUuidV5` returns the same UUID for the same name.
2. `createUlid` returns a 26-character ULID, and a function from `createUlidFactory` never returns a smaller id within the same millisecond.
3. `createNanoId` returns an id of the asked length from the asked alphabet, with every character equally likely.
4. `createPrefixedId` returns `<prefix>_<body>`, and `parsePrefixedId` returns the prefix and the body or `undefined`.
5. `createToken` and `createNumericCode` use the secure random source only, and throw when the runtime has none.
6. The timestamp readers return the creation time stored in an id, or `undefined` for an id without one.
7. `createObjectId` and `createSnowflakeFactory` make ids in the MongoDB and snowflake layouts, and `parseSnowflake` reads one with the epoch it is given.
8. `createReadableCode` makes a code without look-alike characters, and `parseReadableCode` reads what a person typed.
9. `shortenUuid`, `expandUuid`, `encodeBase62`, `decodeBase62`, `encodeNumericId` and `decodeNumericId` write UUIDs, bytes and numbers as short text and read them back.

**Out of scope:** a random UUID, which `crypto.randomUUID()` gives; checking an id, such as `isUuid` and `isUlid`, which is the [`validate`](../validate/README.md) package's; CUID2, which needs SHA-3; hashing and signing, which are the [`crypto`](../crypto/README.md) package's; ids a server coordinates; a short id apart from `createNanoId` with an alphabet; a UUID's version number and the all-zero UUID, which are one character and a literal; a check of a prefixed id apart from `parsePrefixedId` with a `prefix`; a counter in memory, which restarts with the process and is unsafe for invoice numbers.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/id/package.json      name @sgx4u/id-toolkit, one export ".", depends on encoding
packages/id/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/id/src/constants/    ID_ALPHABETS, UUID_NAMESPACES and Crockford's alphabet
packages/id/src/utils/        code two or more functions share: random picks, the clock, UUID bytes, the number scramble
packages/id/src/input-sweep.test.ts     every function called with awkward values on frozen input
packages/id/src/hostile-input.test.ts   every reader of text finishes a 100,000 character input in time
```

One entry point, `@sgx4u/id-toolkit`, with tree-shakeable named exports that take their options on each call.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- The text `encodeNumericId` writes is stored by applications, so a change to its steps breaks them.
- Random bytes come from `crypto.getRandomValues` only. Never `Math.random`, and no silent fallback.
- `random` and `now` can be given to every creator, so tests give the same result each time.
- A character is picked by rejection sampling, never by modulo, so every character is equally likely.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ id/D-001 · Ids come from the secure random source; checking them stays in validate</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** The [`validate`](../validate/README.md) package checks the shape of UUIDs, ULIDs, nano ids and CUIDs, but nothing in the toolkit creates one. Ids are often used as values nobody can guess, so the random source matters.

**Decision.** The package creates ids with `crypto.getRandomValues` and throws when it is missing. It has no checks of its own; its README links to them.

**Options.**

- **Create here, check in `validate`** — chosen: no function exists twice.
- **Fall back to `Math.random` where there is no secure source** — rejected: an id that looks random but can be guessed is a security defect.

**Consequences.**

- `createUuidV5` is async because SHA-1 comes from Web Crypto.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should the default body of a prefixed id be a version 7 UUID in Base62 or a nano id?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: a version 7 UUID in Base62: it sorts by time and is 22 characters.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on | Status  |
| ------------------------------------------------------------------------------------------------- | ---------- | ------- |
| [id/T-001](./T-001-create-the-package.md): Create the id package with UUIDs, short ids and tokens | —          | ✅ done |
| [id/T-002](./T-002-time-ordered-ids.md): Add ULIDs, object ids and snowflake ids                  | id/T-001   | ✅ done |
| [id/T-003](./T-003-prefixed-ids.md): Add prefixed ids and Base62                                  | id/T-001   | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/id`](../../../project/id/README.md) that describe this module
