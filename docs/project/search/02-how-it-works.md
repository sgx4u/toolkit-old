<div align="center">
<h1 align="center">⚙️ How @sgx4u/search-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed](#contract)
- [Closest or fuzzy](#which-match)
- [Joining two rankings](#fusion)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed</h2>

No function changes a value you pass in. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call. `fuseRankings` throws a `RangeError` when `constant` is negative or not finite. Nothing else throws.

<br />

<h2 id="which-match">🎯 Closest or fuzzy</h2>

`findClosestMatch` is for a typing mistake: it compares whole texts. `findFuzzyMatches` is for a person who types a few letters of a long name: the letters must be there in order.

```ts
import { findClosestMatch, findFuzzyMatches } from "@sgx4u/search-toolkit";

findClosestMatch({ text: "instal", candidates: ["install", "init"] })?.text;
// "install"

findFuzzyMatches({ query: "gco", candidates: ["git checkout"] });
// [
//     {
//         text: "git checkout",
//         index: 0,
//         score: 75,
//         ranges: [
//             { start: 0, end: 1 },
//             { start: 4, end: 5 },
//             { start: 9, end: 10 },
//         ],
//     },
// ]
```

<br />

<h2 id="fusion">🔗 Joining two rankings</h2>

A BM25 score and a cosine similarity have different scales, so they cannot be added. `fuseRankings` uses only the place of each item in each list.

```ts
import { fuseRankings } from "@sgx4u/search-toolkit";

const byWords = [{ id: "a" }, { id: "b" }];
const byMeaning = [{ id: "b" }, { id: "c" }];

fuseRankings({ rankings: [byWords, byMeaning], by: "id" }).map(
    (entry) => entry.item.id,
);
// ["b", "a", "c"]
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/search-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/string-toolkit`, and only the functions used from it reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
