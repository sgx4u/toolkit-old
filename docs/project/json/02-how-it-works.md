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
- [Patching and hashing](#patching)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed</h2>

No function changes a value you pass in. Text that cannot be read and a patch that cannot apply give `undefined`, so there is nothing to catch. Only `parseNdjsonStream` can throw: when the source you gave it fails, you get the source's error.

<br />

<h2 id="reading">📖 Reading a model reply</h2>

`parseLlmJson` finds the first object or array, preferring one in a code fence, repairs the usual mistakes and parses it. A reply that was cut off succeeds with what arrived and `complete: false`.

```ts
import { parseLlmJson, repairJson } from "@sgx4u/json-toolkit";

await parseLlmJson("Sorry");
// { success: false, reason: "No JSON value could be read from the text." }

repairJson("[True, None");
// "[true,null]"
```

<br />

<h2 id="streams">🌊 Reading a stream</h2>

Push chunks into `createJsonStream` and read the value whenever you want to draw it. Each character is read once, so small chunks stay cheap. A number shows only once something follows it, so `12` is never shown for `1200`.

```ts
import { parsePartialJson } from "@sgx4u/json-toolkit";

parsePartialJson("[1, 2, 3");
// { value: [1, 2], complete: false }
```

<br />

<h2 id="patching">🩹 Patching and hashing</h2>

A JSON Patch is atomic: all of it applies, or you get `undefined`. A merge patch is shorter, but it cannot store `null`. `canonicalizeJson` sorts keys, so `hashJson` gives equal data an equal digest.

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
