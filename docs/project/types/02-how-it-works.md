<div align="center">
<h1 align="center">⚙️ How @sgx4u/types-toolkit Works ⚙️</h1>

<h3 align="center">The rules the types follow, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Unions stay apart](#unions)
- [Which keys may go together](#one-of)
- [What is left as it is](#built-ins)
- [Paths](#paths)
- [Letter case](#case)
- [Limits](#limits)

<br />

<h2 id="unions">🔀 Unions stay apart</h2>

The built-in `Omit` merges the members of a union and loses what tells them apart. The types here work on each member.

```ts
import type { DistributiveOmit } from "@sgx4u/types-toolkit";

type Shape =
    | { kind: "circle"; id: string; radius: number }
    | { kind: "square"; id: string; side: number };

type NewShape = DistributiveOmit<Shape, "id">;
// { kind: "circle"; radius: number } | { kind: "square"; side: number }
```

`StrictOmit` does the same and rejects a key that no member has.

<br />

<h2 id="one-of">🔑 Which keys may go together</h2>

The `Require…` types work on each member of a union. A member gets the rule for the named keys it has, and one with none of them stays as it is. Without key names, `RequireAtLeastOne` and `RequireExactlyOne` count the optional keys of a member, or all its declared keys when none is optional. Index signatures do not count, and primitives, arrays and built-ins stay as they are.

```ts
import type { RequireAtLeastOne } from "@sgx4u/types-toolkit";

type Event = RequireAtLeastOne<
    { kind: "key"; code?: string } | { kind: "tap"; x?: number }
>;
// { kind: "key"; code: string } | { kind: "tap"; x: number }
```

<br />

<h2 id="built-ins">🧊 What is left as it is</h2>

A type that walks into an object stops at functions, dates, regular expressions, promises and other built-ins. The package README has [the whole list](../../../packages/types/README.md#built-ins). `DeepPartial` and `DeepReadonly` do walk into maps and sets. `any` stays `any` in the deep types, so a loose value does not turn into an odd shape.

A plain object with `name`, `message` and `stack` is data: a log record or an API error is converted like any object. A property typed `Error` stays whole, and `Jsonify` makes it `{}`.

```ts
import type { CamelCaseKeys, Jsonify } from "@sgx4u/types-toolkit";

type Log = CamelCaseKeys<{ name: string; message: string; user_id: number }>;
// { name: string; message: string; userId: number }

type Sent = Jsonify<{ cause: Error }>;
// { cause: Record<string, never> }
```

A type cannot see how a value was made. A class instance looks like a plain object, so its methods have paths and its keys are converted.

<br />

<h2 id="paths">🧭 Paths</h2>

The path types follow `getPath` of `@sgx4u/object-toolkit`. `PathOf` writes array items in brackets, and `PathValue` reads both forms. A path built from a variable, such as `` `a.${string}` ``, gives `unknown` when no index signature or array item answers that part.

```ts
import type { PathOf, PathValue } from "@sgx4u/types-toolkit";

type Data = { users: { name: string }[] };

type Path = PathOf<Data>;
// "users" | `users[${number}]` | `users[${number}].name`

type Name = PathValue<Data, "users.0.name">;
// string | undefined
```

An array item and a value of an index signature may be missing, so their type has `undefined`. A key that holds `.`, `[` or `]` cannot be written in a path.

<br />

<h2 id="case">🔤 Letter case</h2>

The case types split words as `splitWords` of `@sgx4u/string-toolkit` does for identifiers: at separators, at a change from lower to upper case, before the last capital of an acronym, and between letters and digits.

```ts
import type { CamelCase, SnakeCase } from "@sgx4u/types-toolkit";

type Name = CamelCase<"XMLHttpRequest">;
// "xmlHttpRequest"

type Column = SnakeCase<"userID">;
// "user_id"
```

Only ASCII characters and the apostrophe `’` separate words, and only ASCII digits are digits. Any other symbol or space outside ASCII is read as a letter without a case, so it can form a word of its own: `SnakeCase<"ab😀cd">` is `"ab_😀_cd"`, as the function writes it. The function drops a symbol such as `—`, and the type keeps it. A combining mark other than the common Latin accents is read the same way: `SnakeCase<"a\u0323">`, an `a` with a separate dot below, splits the two, while the function keeps them together.

<br />

<h2 id="limits">📐 Limits</h2>

A type that goes too deep slows the compiler or stops it, so each has a limit.

| Types                                 | Limit                     |
| ------------------------------------- | ------------------------- |
| Deep types, key converters, `Jsonify` | 20 levels                 |
| `PathOf`                              | 6 keys                    |
| Case types                            | Fewer than 200 characters |
| `TupleOf`                             | 500 items                 |

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
