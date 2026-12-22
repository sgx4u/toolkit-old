<div align="center">
<h1 align="center">🧺 What @sgx4u/array-toolkit Is 🧺</h1>

<h3 align="center">Immutable array helpers for everyday data work.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/array-toolkit` is a set of 120 functions for the array jobs that `map`, `filter` and `sort` leave you to write yourself: group items, split them into pages, sort by several keys, join or upsert by key, compare two arrays as sets, diff them, take a weighted sample, or run an async callback over every item without starting a thousand at once. It never changes the array you give it, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Check a value, and clean an array of empty items
- Take, drop and split, and list the page numbers a pager shows
- Turn records into a table with rows and columns, and split a list into batches by weight
- Chunk, group, index, order by keys, partition and deal items into groups by weight
- Find duplicates, count items, use arrays as sets and measure how much two sets overlap
- Sort by several keys, rank items, take the top items, follow a list of priorities, order by dependencies, make order keys, and search or merge sorted arrays
- Update an array without mutating it, including upserting by key and moving several items at once
- Zip, join by key and interleave
- Find the smallest and largest item, keep every step of a reduction, and build ranges
- Shuffle and sample, repeatably with a seed
- Diff two arrays and apply the patch
- Build combinations, permutations and pairs
- Map, filter and reduce asynchronously with a concurrency limit

Each area has its own list in the [Functions section of the package README](../../../packages/array/README.md#functions). Two neighbours have a package of their own: [statistics](../statistics/README.md) and [trees](../tree/README.md).

<br />

<h2 id="design">🚧 What it is built on</h2>

- It adds something over the language. A function is here only when it does more than one built-in does.
- It trusts your types. A function takes what its types say, and TypeScript reports a wrong call. See [How it works](./02-how-it-works.md#types).
- It reads one property per key. `by: "address.city"` reads the property whose name is `address.city`.
- Every option goes on the call. If you want the same `equals` or `locale` everywhere, write a small wrapper function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

It is on npm as [`@sgx4u/array-toolkit`](https://www.npmjs.com/package/@sgx4u/array-toolkit). What each version changed is in the package's [changelog](../../../packages/array/CHANGELOG.md).

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
