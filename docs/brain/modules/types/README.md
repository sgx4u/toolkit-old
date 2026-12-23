---
id: types
type: module
code: [packages/types/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🧬 Types 🧬</h1>

<h3 align="center">Utility types for objects, unions, JSON, arrays, strings and paths, with no runtime code.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **42 types, version 1.0.0, not published.** The package's own README lists every type; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/types`](../../../project/types/README.md).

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

Callers import the utility types every TypeScript project rewrites, from one package that adds nothing to the bundle.

1. The package has no runtime output: every export is a type, and an import of it compiles away.
2. Objects: `Simplify`, `Merge`, `Writable`, `PartialBy`, `RequiredBy`, `NonNullableBy`, `StrictOmit`, `DistributiveOmit`, `DistributivePick`, `PickByValue`, `OmitByValue`, `KeysOfType`, `ValueOf` and `Entries` reshape one level, and `DeepPartial` and `DeepReadonly` go through objects, arrays, tuples, maps and sets, leaving functions, dates and other built-ins as they are.
3. `RequireAtLeastOne`, `RequireExactlyOne`, `RequireAllOrNone` and `ExclusiveUnion` say which keys may go together. They work on each member of a union.
4. `PathOf` and `PathValue` follow how `getPath` of the [`object`](../object/README.md) package reads a path.
5. `Brand`, `LiteralUnion`, `UnionToIntersection`, `IsEqual`, `IsAny` and `IsNever` tag, widen and compare types.
6. `JsonValue`, `JsonObject` and `Jsonify` type JSON data.
7. `NonEmptyArray`, `TupleOf`, `Last`, `Awaitable` and `Constructor` type lists, promises and classes.
8. `CamelCase`, `PascalCase`, `SnakeCase`, `KebabCase`, `CamelCaseKeys` and `SnakeCaseKeys` follow the word rules of the [`string`](../string/README.md) package for ordinary identifiers.

**Out of scope:** type guards that run, which are in the package of their subject; schema validation; types that describe one library or framework; a type that is one short expression (`Nullable`, `Maybe`, `Arrayable`, `ArrayElement`, `Head`, `Tail`, `JsonArray`, `ReadonlyNonEmptyArray`, `Primitive`, `Falsy`, `AsyncReturnType`, `AnyFunction`, `AsyncFunction`, `AbstractConstructor`, `Predicate`, `TypeGuard`, `Comparator`); `Unbrand`, `IsUnknown`, `Split`, `Join`, `DeepRequired` and `DeepWritable`, which are seldom needed; `Expect` and `ExpectNot`, since `expectTypeOf` of Vitest does their work.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/types/package.json      name @sgx4u/types-toolkit, one export ".", scripts
packages/types/src/              one folder per type: <name>.type.ts and <name>.test-d.ts
packages/types/src/types/        the helpers several types share: built-ins (the list the package README repeats), keys, words
packages/types/src/input-sweep.test.ts        holds the entry to no runtime export
packages/types/src/*.test-d.ts                every type with generics, values in a generic function, index signatures, built-ins, unions, any, unknown and never
packages/types/src/package-functions.test.ts  holds the path and case types to the object and string functions
packages/types/README.md         what it is, install, usage, conventions and the list of types
```

One entry point, `@sgx4u/types-toolkit`. The package has no `FUNCTIONS.md` and no size limit, since it has no function and no code to measure; the list of types in its README is written by hand.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types only. `src/index.ts` exports with `export type`, and the build writes declarations with an empty runtime file.
- Every type has type-level tests (`expectTypeOf` in Vitest's type-check mode), since there is no runtime to cover.
- A recursive type has a depth limit, so a large object cannot hang the compiler.
- The `object`, `string` and `json` packages are dev dependencies for the tests only. The published declarations import nothing.
- When another package exports the same type, such as the JSON types, one of the two uses the other. Never keep two that differ. `JsonValueType` of `chunk` is a different type under a similar name: it takes any object, such as one typed as an `interface`, to read it as `JSON.stringify` writes it.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ types/D-001 · The package has types only, with the names developers know</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** The toolkit's checks assume code that runs: coverage, size limits and an input sweep. Its public types also end in `Type`. A package of utility types fits neither.

**Decision.** The package exports types only. It is tested with type-level tests in place of coverage. Its exports use the well-known names without the `Type` suffix, such as `DeepPartial`, `Brand` and `NonEmptyArray`.

**Options.**

- **Types only, well-known names** — chosen: nothing in the bundle, and a developer finds the name they expect.
- **The house suffix, `DeepPartialType`** — rejected: nobody searches for those names, though it would match the other packages.

**Consequences.**

- The package has no coverage or size limit, set in its own config; the repository scripts need no exception.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Do the names drop the house `Type` suffix?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: yes, as [D-001](#d-001) says.
- ✅ **Q-002 — Which is the oldest TypeScript version the types must compile on?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: the version in the repository's catalog.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                     | Depends on  | Status  |
| ---------------------------------------------------------------------------------------- | ----------- | ------- |
| [types/T-001](./T-001-create-the-package.md): Create the types package with object types | —           | ✅ done |
| [types/T-002](./T-002-unions-json-and-arrays.md): Add union, JSON and array types        | types/T-001 | ✅ done |
| [types/T-003](./T-003-functions-and-strings.md): Add function and string types           | types/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: [`project/types`](../../../project/types/README.md)
