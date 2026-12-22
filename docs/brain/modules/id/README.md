---
id: id
type: module
code: [packages/id/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🪪 ID 🪪</h1>

<h3 align="center">Creates time-ordered, short and prefixed ids from the secure random source.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/id` does not exist. This page is the plan for `@sgx4u/id-toolkit`: what it must do, its 26 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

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

Callers create the common kinds of identifier from a secure random source, read the time out of the time-ordered ones, and give ids a readable prefix such as `user_`.

1. `createUuidV7` returns a UUID that sorts by creation time.
2. `createUlid` returns a 26-character ULID, and a function from `createUlidFactory` never returns a smaller id within the same millisecond.
3. `createNanoId` returns an id of the asked length from the asked alphabet, with every character equally likely.
4. `createPrefixedId` returns `<prefix>_<body>`, and `parsePrefixedId` returns the prefix and the body or `undefined`.
5. `createToken` and `createNumericCode` use the secure random source only, and throw when the runtime has none.
6. The timestamp readers return the creation time stored in an id, or `undefined` for an id without one.

**Out of scope:** a random UUID, which `crypto.randomUUID()` gives; checking an id, such as `isUuid` and `isUlid`, which is the [`validate`](../validate/README.md) package's; CUID2, which needs SHA-3; hashing and signing, which are planned for [`crypto`](../crypto/README.md); ids a server coordinates.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

26 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="uuid">🔹 UUID</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export             | What it does                                                                   |
| ------------------ | ------------------------------------------------------------------------------ |
| `createUuidV7`     | Returns a time-ordered version 7 UUID.                                         |
| `createUuidV5`     | Returns the name-based version 5 UUID of a name in a namespace (async, SHA-1). |
| `getUuidVersion`   | Returns the version number of a UUID.                                          |
| `getUuidTimestamp` | Returns the time inside a version 1, 6 or 7 UUID.                              |
| `NIL_UUID`         | The all-zero UUID.                                                             |
| `UUID_NAMESPACES`  | The standard DNS, URL, OID and X.500 namespaces.                               |

<h3 id="short-ids-and-tokens">🔹 Short ids and tokens</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export              | What it does                                                                   |
| ------------------- | ------------------------------------------------------------------------------ |
| `createNanoId`      | Returns a URL-safe random id; options `length` and `alphabet`.                 |
| `createShortId`     | Returns a short id without look-alike characters, for humans to read out.      |
| `createToken`       | Returns secure random bytes as hex or base64url; option `byteLength`.          |
| `createNumericCode` | Returns a secure random code of digits, such as a six-digit code.              |
| `ID_ALPHABETS`      | Named alphabets: URL-safe, base62, base58, lower-case, digits, no look-alikes. |

<h3 id="timeordered-ids">🔹 Time-ordered ids</h3>

Built by [T-002](./T-002-time-ordered-ids.md).

| Export                   | What it does                                                                     |
| ------------------------ | -------------------------------------------------------------------------------- |
| `createUlid`             | Returns a ULID.                                                                  |
| `createUlidFactory`      | Returns a function whose ULIDs always increase, also within one millisecond.     |
| `getUlidTimestamp`       | Returns the time inside a ULID.                                                  |
| `createObjectId`         | Returns a 24-character hexadecimal id in the MongoDB layout.                     |
| `getObjectIdTimestamp`   | Returns the time inside such an id.                                              |
| `createSnowflakeFactory` | Returns a function that makes 64-bit ids from a time, a worker id and a counter. |
| `parseSnowflake`         | Returns the time, worker id and counter of a snowflake id.                       |

<h3 id="prefixed-ids-and-encoding">🔹 Prefixed ids and encoding</h3>

Built by [T-003](./T-003-prefixed-ids.md).

| Export             | What it does                                                            |
| ------------------ | ----------------------------------------------------------------------- |
| `createPrefixedId` | Returns `<prefix>_<body>`, the body a base62 version 7 UUID by default. |
| `parsePrefixedId`  | Returns the prefix and the body, or `undefined`.                        |
| `isPrefixedId`     | True when an id has the given prefix and a well-formed body.            |
| `encodeBase62`     | Encodes bytes or a big integer in base62.                               |
| `decodeBase62`     | Decodes base62 text.                                                    |
| `shortenUuid`      | Writes a UUID as 22 base62 characters.                                  |
| `expandUuid`       | Turns the short form back into a UUID.                                  |
| `createSequence`   | Returns an in-process counter with an optional prefix and padding.      |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/id/    not created yet; id/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/id-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Random bytes come from `crypto.getRandomValues` only. Never `Math.random`, and no silent fallback.
- `random` and `now` can be given to every creator, so tests give the same result each time.
- A character is picked by rejection sampling, never by modulo, so every character is equally likely.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ id/D-001 · Ids come from the secure random source; checking them stays in validate</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** The [`validate`](../validate/README.md) package checks the shape of UUIDs, ULIDs, nano ids and CUIDs, but nothing in the toolkit creates one. Ids are often used as values nobody can guess, so the random source matters.

**Decision.** The package creates ids with `crypto.getRandomValues` and throws when it is missing. It has no checks of its own; its README links to them.

**Options.**

- **Create here, check in `validate`** — preferred: no function exists twice.
- **Fall back to `Math.random` where there is no secure source** — an id that looks random but can be guessed is a security defect.

**Consequences.**

- `createUuidV5` is async because SHA-1 comes from Web Crypto.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Should the default body of a prefixed id be a version 7 UUID in Base62 or a nano id?** Raised 2026-12-23. Default applied: a version 7 UUID in Base62: it sorts by time and is 22 characters.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on | Status   |
| ------------------------------------------------------------------------------------------------- | ---------- | -------- |
| [id/T-001](./T-001-create-the-package.md): Create the id package with UUIDs, short ids and tokens | —          | 🟢 ready |
| [id/T-002](./T-002-time-ordered-ids.md): Add ULIDs, object ids and snowflake ids                  | id/T-001   | ⬜ todo  |
| [id/T-003](./T-003-prefixed-ids.md): Add prefixed ids and Base62                                  | id/T-001   | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; id/T-001 writes `docs/project/id/`
