<div align="center">
<h1 align="center">⚙️ How @sgx4u/tree-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [The shape of a tree](#shape)
- [Nothing is dropped](#orphans)
- [Where a node sits](#position)
- [Editing a tree](#editing)
- [Rows and totals](#rows)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="shape">🧱 The shape of a tree</h2>

A tree is an array of nodes, and a node keeps its children in `children`. When your data uses another name, pass it.

```ts
import { flattenTree } from "@sgx4u/tree-toolkit";

flattenTree({
    array: [{ id: 1, kids: [{ id: 2 }] }],
    childrenKey: "kids",
}).map((node) => node.id);
// [1, 2]
```

<br />

<h2 id="orphans">🧩 Nothing is dropped</h2>

An item whose parent is not in the list becomes a root, so you still see it.

```ts
import { buildTree } from "@sgx4u/tree-toolkit";

buildTree([
    { id: 1, parentId: null },
    { id: 2, parentId: 99 },
]).map((node) => node.id);
// [1, 2]
```

A number id and its text match, so ids from a form or a CSV file still find their parents: `parentId: "1"` finds `id: 1`. An exact match comes first.

<br />

<h2 id="position">📍 Where a node sits</h2>

A predicate or mapper gets the node and then `{ depth, parent, index }`. That is enough for an indented label or an outline number.

```ts
import { mapTree } from "@sgx4u/tree-toolkit";

mapTree({
    array: [{ name: "a", children: [{ name: "b" }] }],
    mapper: (node, { depth }) => ({
        label: `${"-".repeat(depth)}${node.name}`,
    }),
});
// [{ label: "a", children: [{ label: "-b", children: [] }] }]
```

<br />

<h2 id="editing">✂️ Editing a tree</h2>

`insertTreeNode`, `moveTreeNode`, `removeTreeNodes` and `sortTree` return a copy of the whole tree. Nodes are picked with a predicate. A call that cannot be done, such as a move of a folder into itself or a parent that matches nothing, gives `undefined`.

```ts
import { moveTreeNode } from "@sgx4u/tree-toolkit";

moveTreeNode({
    array: [{ id: 1, children: [{ id: 2 }] }],
    source: (node) => node.id === 1,
    parent: (node) => node.id === 2,
});
// undefined
```

<br />

<h2 id="rows">📋 Rows and totals</h2>

`listTreeRows` gives what a tree view draws: each visible node with its depth, place and sibling count. `aggregateTree` works from the leaves up, so a folder gets the sum of what is in it.

```ts
import { aggregateTree } from "@sgx4u/tree-toolkit";

aggregateTree<{ size?: number; children?: { size: number }[] }, number>({
    array: [{ children: [{ size: 2 }, { size: 3 }] }],
    aggregator: ({ node, childResults }) =>
        childResults.reduce((total, size) => total + size, node.size ?? 0),
})[0]?.value;
// 5
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/tree-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
