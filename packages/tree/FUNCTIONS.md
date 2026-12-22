# Function reference

Every function `@sgx4u/tree-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                 | What it does                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [`buildTree`](./src/build-tree/build-tree.ts)            | Builds a forest from flat items that each name an id and a parent id.        |
| [`filterTree`](./src/filter-tree/filter-tree.ts)         | Filters a forest, keeping the ancestors of every match.                      |
| [`findTreePath`](./src/find-tree-path/find-tree-path.ts) | Returns the nodes from the root to the first match in depth-first pre-order. |
| [`flattenTree`](./src/flatten-tree/flatten-tree.ts)      | Lists every node of a forest in depth-first pre-order.                       |
| [`mapTree`](./src/map-tree/map-tree.ts)                  | Maps every node of a forest and keeps the same shape.                        |
