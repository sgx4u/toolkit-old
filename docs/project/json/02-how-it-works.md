<div align="center">
<h1 align="center">⚙️ How @sgx4u/json-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed](#contract)
- [Reading a model reply](#reading)
- [Reading a stream](#streams)
- [Querying, copying and storing](#querying)
- [Patching and hashing](#patching)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed</h2>

No function changes a value you pass in. Text that cannot be read and a patch that cannot apply give `undefined`, so there is nothing to catch. Only `parseNdjsonStream` and `parseJsonArrayStream` can throw: when the source you gave it fails, you get the source's error.

<br />

<h2 id="reading">📖 Reading a model reply</h2>

A JSON number becomes a JavaScript number, so an integer beyond `Number.MAX_SAFE_INTEGER` is rounded. Ask for a 64-bit id as a string.

`parseLlmJson` finds the first object or array, preferring one in a code fence, repairs the usual mistakes and parses it. It never answers with a part of a broken value of JSON: once a bracket has clearly started as JSON, with a quoted key or an object or array as its first item, and cannot be read, the search goes on only after its matching bracket. A reply that was cut off succeeds with what arrived and `complete: false`. A number at the very end of a cut-off object or array is left out, because `12` may have been `1200`. A number with a leading zero, such as a zip code `02134`, becomes the text `"02134"`, so no digit is lost. An escape that JSON does not have, such as `\d` in a regular expression or `\U` in a Windows path, keeps its backslash.

```ts
import { parseLlmJson, repairJson } from "@sgx4u/json-toolkit";

await parseLlmJson("Sorry");
// { success: false, reason: "No JSON value could be read from the text." }

repairJson("[True, None");
// "[true,null]"
```

<br />

<h2 id="streams">🌊 Reading a stream</h2>

Push chunks into `createJsonStream` and read the value whenever you want to draw it. Each character is read once, so small chunks stay cheap. A broken value is skipped as a whole, as for a reply. A number shows only once something follows it, so `12` is never shown for `1200`. Brackets that look like a part of the prose give way to the object or other array that follows: a citation such as `[1]` or `[1, 2]`, an empty `[]` or `{}` and an array directly after a word, such as `data["name"]`. A stream reads no text again, so a quote in the prose, as in `[’90s]`, can hide the value after it; `extractJson` and `parseLlmJson` go back for it.

```ts
import { parsePartialJson } from "@sgx4u/json-toolkit";

parsePartialJson("[1, 2, 3");
// { value: [1, 2], complete: false }
```

`parseJsonArrayStream` hands you each item of a large array once it is complete, and holds only that item. Pass `onInvalidJson` to learn that the text was cut off or wrong; `findJsonError` gives the same message, line and column for a whole text.

```ts
import { findJsonError } from "@sgx4u/json-toolkit";

findJsonError("[1,\n 2 3]");
// { message: "Expected ',' or ']'", offset: 7, line: 2, column: 4 }
```

<br />

<h2 id="querying">🔎 Querying, copying and storing</h2>

`queryJson` reads JSONPath as RFC 9535 defines it, without `match` and `search`. It runs nothing from the path, and it gives `undefined` rather than do more than 5,000,000 steps of work, where a `..` search takes about three steps for each value. `toJsonValue` makes any value safe to log. `serializeTypedJson` keeps types and shared references, and only `parseTypedJson` reads its text.

```ts
import {
    parseTypedJson,
    queryJson,
    serializeTypedJson,
    toJsonValue,
} from "@sgx4u/json-toolkit";

queryJson({
    document: { items: [{ n: 1 }, { n: 5 }] },
    path: "$.items[?@.n > 2]",
});
// [{ value: { n: 5 }, pointer: "/items/1" }]

toJsonValue({ value: { id: 10n, tags: new Set(["a"]) } });
// { id: "10", tags: ["a"] }

parseTypedJson(serializeTypedJson(new Map([["a", 1n]]))!);
// Map { "a" => 1n }
```

<br />

<h2 id="patching">🩹 Patching and hashing</h2>

A JSON Patch is atomic: all of it applies, or you get `undefined`. A merge patch is shorter, but it cannot store `null`. `canonicalizeJson` sorts keys, so `hashJson` gives equal data an equal digest. The patch functions take JSON data: pass a `Date`, `Map` or `Set` through `toJsonValue` first, with `maximumItems: Infinity`, because by default it cuts a large value and changes past the cut are lost.

```ts
import { createJsonMergePatch, createJsonPatch } from "@sgx4u/json-toolkit";

createJsonPatch({ before: [1, 3], after: [1, 2, 3] });
// [{ op: "add", path: "/1", value: 2 }]

createJsonMergePatch({ before: { a: 1, b: 2 }, after: { b: 3 } });
// { a: null, b: 3 }
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/json-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
