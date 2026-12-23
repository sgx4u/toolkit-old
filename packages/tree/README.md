<div align="center">
<h1 align="center">⚙️ @sgx4u/tree-toolkit ⚙️</h1>

<h3 align="center">Builds, edits, sorts, lists, filters, maps, totals and searches trees of plain objects.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/tree-toolkit` is 12 functions for trees of plain objects such as menus, folders and comment threads: build one from a flat list or from paths, add, move, remove and sort nodes, list its rows, filter it, map it, total it, and find the path to a node. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/tree-toolkit       # pnpm
npm install @sgx4u/tree-toolkit    # npm
yarn add @sgx4u/tree-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    buildTreeFromPaths,
    listTreeRows,
    moveTreeNode,
    removeTreeNodes,
} from "@sgx4u/tree-toolkit";

const files = buildTreeFromPaths(["src/a.ts", "src/b.ts", "docs/c.md"]);

listTreeRows(files).map((row) => `${"  ".repeat(row.depth)}${row.node.name}`);
// ["src", "  a.ts", "  b.ts", "docs", "  c.md"]

const moved = moveTreeNode({
    array: files,
    source: (node) => node.path === "src/b.ts",
    parent: (node) => node.path === "docs",
});

listTreeRows(moved ?? []).map((row) => row.node.name);
// ["src", "a.ts", "docs", "c.md", "b.ts"]

removeTreeNodes({ array: files, predicate: (node) => node.name === "src" });
// [
//     {
//         name: "docs",
//         path: "docs",
//         children: [{ name: "c.md", path: "docs/c.md", children: [] }],
//     },
// ]
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **A tree is an array of roots.** Each node is an object with a `children` array. Pass `childrenKey` when yours has another name. A node without children is a leaf.
- **Write children where you read them.** Set `childrenKey` to the property `getChildren` reads, because the functions that edit, filter or map a forest write the children under `childrenKey` and otherwise leave that property with the old ones, which a nested source such as `node.nested.list` always does.
- **Callbacks get the position.** A predicate or mapper takes the node, then `{ depth, parent, index }`. `sortTree` compares two nodes, and `aggregateTree` takes one object with the node, its position and the values of its children.
- **Any depth.** The functions use their own stack, so 100,000 levels do not overflow the call stack.
- **No cycles in a built tree.** A tree that contains itself is not detected, and the walk does not end. `buildTree` and `buildTreeFromPaths` never make one.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/FUNCTIONS.md) lists all 12 in one table; `pnpm functions` writes it and these lines.

<h3 id="build">Build and list</h3>

Go from a flat list or paths to a tree and back.

- [`buildTree`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/build-tree/build-tree.ts) — Builds a forest from flat items that each name an id and a parent id.
- [`buildTreeFromPaths`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/build-tree-from-paths/build-tree-from-paths.ts) — Builds a forest of folders and files from a list of paths.
- [`flattenTree`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/flatten-tree/flatten-tree.ts) — Lists every node of a forest in depth-first pre-order.
- [`listTreeRows`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/list-tree-rows/list-tree-rows.ts) — Lists the rows a tree view shows, in display order, each with its depth, parent and place among its siblings.

<h3 id="edit">Edit</h3>

Get a copy of a tree with nodes added, moved, removed or reordered.

- [`insertTreeNode`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/insert-tree-node/insert-tree-node.ts) — Returns a copy of a forest with one node added under a parent, or as a root.
- [`moveTreeNode`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/move-tree-node/move-tree-node.ts) — Returns a copy of a forest with one node, and its descendants, moved to another place.
- [`removeTreeNodes`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/remove-tree-nodes/remove-tree-nodes.ts) — Removes every matching node of a forest, together with its descendants.
- [`sortTree`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/sort-tree/sort-tree.ts) — Returns a copy of a forest with the siblings of every level sorted.

<h3 id="change">Filter and compute</h3>

Make another tree with the same shape or with fewer nodes, or compute a value for each node.

- [`filterTree`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/filter-tree/filter-tree.ts) — Filters a forest, keeping the ancestors of every match.
- [`mapTree`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/map-tree/map-tree.ts) — Maps every node of a forest and keeps the same shape.
- [`aggregateTree`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/aggregate-tree/aggregate-tree.ts) — Computes a value for every node of a forest from the values of its children, from the leaves up.

<h3 id="search">Search</h3>

Find a node and its ancestors.

- [`findTreePath`](https://github.com/sgx4u/toolkit/blob/release/tree-toolkit/v1/packages/tree/src/find-tree-path/find-tree-path.ts) — Returns the nodes from the root to the first match in depth-first pre-order.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
