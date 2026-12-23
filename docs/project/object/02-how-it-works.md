<div align="center">
<h1 align="center">⚙️ How @sgx4u/object-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Paths](#paths)
- [Class instances](#instances)
- [Comparing and copying](#compare)
- [Every level](#levels)
- [Conditions](#conditions)
- [Untrusted data](#safety)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

A function returns a result and leaves your value as it was; `freezeDeep` is the exception, since freezing is its job. None throws, although an error from your own callback reaches you. A function takes what its types say, and TypeScript tells you about a wrong call.

<br />

<h2 id="paths">🧭 Paths</h2>

A path is text or a list of segments, and every path function reads both. A write copies only the objects and arrays along the way. It creates an array before a number and an object before a name.

```ts
import { flattenObject, setPath } from "@sgx4u/object-toolkit";

setPath({ object: { a: { b: 1 } }, path: "a.c[0]", value: 2 });
// { a: { b: 1, c: [2] } }

flattenObject({ a: { b: [1, 2] } });
// { "a.b[0]": 1, "a.b[1]": 2 }
```

A path that cannot be written, such as one into a `Date`, to the `length` of an array or one that would make an array longer than 100001 items, gives you your input back. Items that exist can be changed or removed at any index, but a list of changes that adds items above that limit is applied without them.

<br />

<h2 id="instances">🏷️ Class instances</h2>

A function that copies or searches an object, such as `removeEmptyValues`, `flattenObject` or `omitPaths`, reads a class instance given whole by its own properties, so you get a plain object without the methods. A path write, such as `setPath`, gives the instance back unchanged, and `cloneDeep`, `freezeDeep` and `sanitizeObject` leave it as it is.

`maskValues` is made for logs, so it looks inside instances at every level. An instance with a `toJSON` method is read through it, as `JSON.stringify` would write it, and an `Error` keeps its `cause` and inner `errors`, masked like everything else.

```ts
import { maskValues } from "@sgx4u/object-toolkit";

class Login {
    name = "ann";
    password = "secret";
}

maskValues({ object: { login: new Login() }, keys: ["password"] });
// { login: { name: "ann", password: "***" } }
```

Symbol keys are ignored by the comparing, diffing and path functions.

<br />

<h2 id="compare">⚖️ Comparing and copying</h2>

`isEqual` and `cloneDeep` understand plain objects, arrays, `Date`, `RegExp`, `Map`, `Set` and typed arrays, including values that contain themselves. Functions and class instances are compared and copied by reference. Nested data is followed to 500 levels, and each link of a chain counts as one, so a long linked list can pass the limit.

Records often link to each other, such as users and their friends. A function that walks data enters an object that is part of such a loop only once: `walkObject` and `flattenObject` meet it again as a plain value, and `diffObjects` lists its changes under one path. An object held by two keys without a loop is read at both places.

```ts
import { diffObjects } from "@sgx4u/object-toolkit";

diffObjects({ first: { a: 1, b: 2 }, second: { a: 3 } });
// [
//     { path: ["a"], kind: "changed", before: 1, after: 3 },
//     { path: ["b"], kind: "removed", before: 2 },
// ]
```

<br />

<h2 id="levels">🪆 Every level</h2>

`mapValuesDeep` passes every value that is not a plain object or array through your function. `omitBy` with `deep: true` drops entries at any depth, and never removes an array item. The result types of `omitBy` with `deep`, `removeEmptyValues` with `deep`, `pickPaths` and `omitPaths` mark every nested key optional, so TypeScript asks you to check before you read one.

```ts
import { mapValuesDeep, omitBy } from "@sgx4u/object-toolkit";

mapValuesDeep({
    object: { name: " Ann ", tags: [" a "] },
    mapper: (value) => (typeof value === "string" ? value.trim() : value),
});
// { name: "Ann", tags: ["a"] }

omitBy({
    object: { id: 1, note: undefined, items: [{ note: undefined }] },
    predicate: (value) => value === undefined,
    deep: true,
});
// { id: 1, items: [{}] }
```

<br />

<h2 id="conditions">🔎 Conditions</h2>

`matchesCondition` checks an object against a condition you can save as JSON, such as who sees a feature. Keys are paths, and the operators start with `$`.

```ts
import { matchesCondition } from "@sgx4u/object-toolkit";

matchesCondition({
    object: { plan: "pro", user: { age: 30 } },
    condition: { plan: { $in: ["pro", "team"] }, "user.age": { $gte: 18 } },
});
// true
```

A condition with a mistake, such as an unknown operator, gives `undefined` and not `false`. No code in a condition is run, and there is no regular expression operator. A `Date` is compared only with another `Date`, so a date saved as text does not match a `Date` object.

<br />

<h2 id="safety">🛡️ Untrusted data</h2>

Paths, merges, `unflattenObject` and `zipObject` skip `__proto__`, so text from a request cannot change what every object inherits. Before you hand parsed JSON to other code, `sanitizeObject` removes `__proto__`, `constructor` and `prototype` from it. It does not check that the data has the shape you expect.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/object-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. It has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
