# Function reference

Every function `@sgx4u/tree-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                     | What it does                                                                                                  |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`aggregateTree`](./src/aggregate-tree/aggregate-tree.ts)                    | Computes a value for every node of a forest from the values of its children, from the leaves up.              |
| [`buildTree`](./src/build-tree/build-tree.ts)                                | Builds a forest from flat items that each name an id and a parent id.                                         |
| [`buildTreeFromPaths`](./src/build-tree-from-paths/build-tree-from-paths.ts) | Builds a forest of folders and files from a list of paths.                                                    |
| [`filterTree`](./src/filter-tree/filter-tree.ts)                             | Filters a forest, keeping the ancestors of every match.                                                       |
| [`findTreePath`](./src/find-tree-path/find-tree-path.ts)                     | Returns the nodes from the root to the first match in depth-first pre-order.                                  |
| [`flattenTree`](./src/flatten-tree/flatten-tree.ts)                          | Lists every node of a forest in depth-first pre-order.                                                        |
| [`insertTreeNode`](./src/insert-tree-node/insert-tree-node.ts)               | Returns a copy of a forest with one node added under a parent, or as a root.                                  |
| [`listTreeRows`](./src/list-tree-rows/list-tree-rows.ts)                     | Lists the rows a tree view shows, in display order, each with its depth, parent and place among its siblings. |
| [`mapTree`](./src/map-tree/map-tree.ts)                                      | Maps every node of a forest and keeps the same shape.                                                         |
| [`moveTreeNode`](./src/move-tree-node/move-tree-node.ts)                     | Returns a copy of a forest with one node, and its descendants, moved to another place.                        |
| [`removeTreeNodes`](./src/remove-tree-nodes/remove-tree-nodes.ts)            | Removes every matching node of a forest, together with its descendants.                                       |
| [`sortTree`](./src/sort-tree/sort-tree.ts)                                   | Returns a copy of a forest with the siblings of every level sorted.                                           |
