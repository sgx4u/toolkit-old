---
id: types
type: module
code: [packages/types/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🧬 Types 🧬</h1>

<h3 align="center">The utility types every TypeScript project rewrites, with no runtime code.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/types` does not exist. This page is the plan for `@sgx4u/types-toolkit`: what it must do, its 60 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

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

Callers import the utility types every TypeScript project rewrites, from one package that adds nothing to the bundle.

1. The package has no runtime output: every export is a type, and an import of it compiles away.
2. Each type has a type-level test for the cases it supports and for `any`, `never`, `unknown`, unions and optional properties.
3. The deep types (`DeepPartial`, `DeepReadonly`, `DeepRequired`) go through objects, arrays, tuples, maps and sets, and leave functions, dates and other built-ins as they are.
4. `Simplify` shows a flat object in editor hovers, and a `Brand` value cannot be assigned from the unbranded type.
5. `PathOf` and `PathValue` give the dot paths of an object and the type at a path, to a fixed depth so the compiler does not hang.

**Out of scope:** type guards that run, which are in the package of their subject; schema validation; types that describe one library or framework.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

60 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="objects">🔹 Objects</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export              | What it does                                        |
| ------------------- | --------------------------------------------------- |
| `Simplify`          | Flattens intersections so a hover shows one object. |
| `Merge`             | Combines two object types, the second winning.      |
| `Writable`          | Removes `readonly` from the properties.             |
| `PartialBy`         | Makes the named keys optional.                      |
| `RequiredBy`        | Makes the named keys required.                      |
| `StrictOmit`        | `Omit` that only accepts keys that exist.           |
| `PickByValue`       | Keeps the properties whose value has a type.        |
| `OmitByValue`       | Drops the properties whose value has a type.        |
| `ValueOf`           | The union of an object's value types.               |
| `KeysOfType`        | The keys whose value has a type.                    |
| `Entries`           | The type of `Object.entries` for an object type.    |
| `RequireAtLeastOne` | At least one of the named keys must be present.     |
| `RequireExactlyOne` | Exactly one of the named keys must be present.      |
| `DeepPartial`       | Makes every nested property optional.               |
| `DeepRequired`      | Makes every nested property required.               |
| `DeepReadonly`      | Makes every nested property read-only.              |
| `DeepWritable`      | Removes `readonly` at every level.                  |
| `PathOf`            | The dot paths of an object type.                    |
| `PathValue`         | The type at a dot path.                             |

<h3 id="unions-primitives-and-json">🔹 Unions, primitives and JSON</h3>

Built by [T-002](./T-002-unions-json-and-arrays.md).

| Export                | What it does                                                                 |
| --------------------- | ---------------------------------------------------------------------------- |
| `Brand`               | A nominal type: a base type with a unique tag.                               |
| `Unbrand`             | The base type of a branded type.                                             |
| `Nullable`            | A type or `null`.                                                            |
| `Maybe`               | A type, `null` or `undefined`.                                               |
| `LiteralUnion`        | A union of literals that still accepts the base type and keeps autocomplete. |
| `UnionToIntersection` | Turns a union into an intersection.                                          |
| `Primitive`           | Every primitive type.                                                        |
| `Falsy`               | Every falsy value type.                                                      |
| `IsEqual`             | `true` when two types are identical.                                         |
| `IsAny`               | `true` for `any`.                                                            |
| `IsNever`             | `true` for `never`.                                                          |
| `IsUnknown`           | `true` for `unknown`.                                                        |
| `JsonValue`           | Any value JSON can hold.                                                     |
| `JsonObject`          | A JSON object.                                                               |
| `JsonArray`           | A JSON array.                                                                |
| `Jsonify`             | The type a value has after a JSON round trip.                                |

<h3 id="arrays-and-tuples">🔹 Arrays and tuples</h3>

Built by [T-002](./T-002-unions-json-and-arrays.md).

| Export                  | What it does                     |
| ----------------------- | -------------------------------- |
| `NonEmptyArray`         | An array with at least one item. |
| `ReadonlyNonEmptyArray` | The read-only form.              |
| `ArrayElement`          | The item type of an array.       |
| `Arrayable`             | A value or an array of it.       |
| `TupleOf`               | A tuple of a fixed length.       |
| `Head`                  | The first item type of a tuple.  |
| `Tail`                  | A tuple without its first item.  |
| `Last`                  | The last item type of a tuple.   |

<h3 id="functions-and-promises">🔹 Functions and promises</h3>

Built by [T-003](./T-003-functions-and-strings.md).

| Export                | What it does                                   |
| --------------------- | ---------------------------------------------- |
| `AnyFunction`         | Any function.                                  |
| `AsyncFunction`       | Any function that returns a promise.           |
| `Awaitable`           | A value or a promise of it.                    |
| `AsyncReturnType`     | The resolved return type of an async function. |
| `Constructor`         | A class that can be constructed.               |
| `AbstractConstructor` | An abstract class.                             |
| `Predicate`           | A function from a value to a boolean.          |
| `TypeGuard`           | A function that narrows a value to a type.     |
| `Comparator`          | A function that orders two values.             |

<h3 id="strings-and-type-tests">🔹 Strings and type tests</h3>

Built by [T-003](./T-003-functions-and-strings.md).

| Export       | What it does                                                    |
| ------------ | --------------------------------------------------------------- |
| `CamelCase`  | A string literal in camel case.                                 |
| `PascalCase` | A string literal in Pascal case.                                |
| `SnakeCase`  | A string literal in snake case.                                 |
| `KebabCase`  | A string literal in kebab case.                                 |
| `Split`      | Splits a string literal into a tuple.                           |
| `Join`       | Joins a tuple of string literals.                               |
| `Expect`     | Fails to compile unless its argument is `true`, for type tests. |
| `ExpectNot`  | Fails to compile unless its argument is `false`.                |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/types/    not created yet; types/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/types-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types only. `src/index.ts` exports with `export type`, and the build writes declarations with an empty runtime file.
- Every type has type-level tests (`expectTypeOf` in Vitest's type-check mode), since there is no runtime to cover.
- A recursive type has a depth limit, so a large object cannot hang the compiler.
- When another package exports the same type, such as the JSON types, one of the two uses the other. Never keep two that differ.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ types/D-001 · The package has types only, with the names developers know</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** The toolkit's checks assume code that runs: coverage, size limits and an input sweep. Its public types also end in `Type`. A package of utility types fits neither.

**Decision.** The package exports types only. It is tested with type-level tests in place of coverage. Its exports use the well-known names without the `Type` suffix, such as `DeepPartial`, `Brand` and `NonEmptyArray`.

**Options.**

- **Types only, well-known names** — preferred: nothing in the bundle, and a developer finds the name they expect.
- **The house suffix, `DeepPartialType`** — nobody searches for those names, though it would match the other packages.

**Consequences.**

- The package rules script and the coverage limits need an exception for a package with no code. The first task adds it.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Do the names drop the house `Type` suffix?** Raised 2026-12-23. Default applied: yes, as [D-001](#d-001) proposes.
- 🟠 **Q-002 — Which is the oldest TypeScript version the types must compile on?** Raised 2026-12-23. Default applied: the version in the repository's catalog.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                     | Depends on  | Status   |
| ---------------------------------------------------------------------------------------- | ----------- | -------- |
| [types/T-001](./T-001-create-the-package.md): Create the types package with object types | —           | 🟢 ready |
| [types/T-002](./T-002-unions-json-and-arrays.md): Add union, JSON and array types        | types/T-001 | ⬜ todo  |
| [types/T-003](./T-003-functions-and-strings.md): Add function and string types           | types/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; types/T-001 writes `docs/project/types/`
