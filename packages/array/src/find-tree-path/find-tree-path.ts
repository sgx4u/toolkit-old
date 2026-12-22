import type { FindTreePathArgumentsType } from "./find-tree-path.type.js";

/**
 * Returns the nodes from the root to the first match in depth-first pre-order.
 *
 * The match is last. A node comes before its children, and siblings keep their
 * order, so the first match is the one `flattenTree` would list first. A node
 * whose children are missing or not an array is a leaf. An empty forest, or a
 * forest with no match, gives `undefined`. The result holds the same node
 * objects as the input. The walk uses its own stack, so a tree of 100,000
 * levels does not overflow the call stack. A forest that contains itself is
 * not detected, so the walk does not end. The input is not mutated.
 *
 * @returns The path from the forest root to the match, or `undefined` when
 * nothing matches.
 * @example
 * findTreePath({
 *     array: [{ id: 1, children: [{ id: 2 }, { id: 3 }] }],
 *     predicate: (node) => node.id === 3,
 * })
 * // [{ id: 1, children: [{ id: 2 }, { id: 3 }] }, { id: 3 }]
 * @see {@link flattenTree} Lists every node of a forest in depth-first pre-order.
 * @see {@link filterTree} Keeps matching nodes and their ancestors.
 * @see {@link mapTree} Maps every node and keeps the same shape.
 * @see {@link findAsync} Returns the first matching item of a flat array.
 */
export function findTreePath<Item>({
    array,
    predicate,
    childrenKey = "children",
    getChildren,
}: FindTreePathArgumentsType<Item>): Item[] | undefined {
    const readChildren =
        getChildren ??
        ((node: Item): unknown =>
            (node as Record<string, unknown>)[childrenKey]);
    const nodes: Item[] = [];
    const parentOf: number[] = [];
    const pending: { node: Item; parent: number }[] = [];
    for (let index = array.length - 1; index >= 0; index -= 1) {
        pending.push({ node: array[index] as Item, parent: -1 });
    }

    while (pending.length > 0) {
        const { node, parent } = pending.pop() as {
            node: Item;
            parent: number;
        };
        const nodeIndex = nodes.length;
        nodes.push(node);
        parentOf.push(parent);
        if (predicate(node)) return pathTo(nodes, parentOf, nodeIndex);

        const children = readChildren(node);
        if (!Array.isArray(children)) continue;

        for (
            let childIndex = children.length - 1;
            childIndex >= 0;
            childIndex -= 1
        ) {
            pending.push({
                node: children[childIndex] as Item,
                parent: nodeIndex,
            });
        }
    }

    return undefined;
}

/** Builds the path from the forest root to `nodeIndex`. */
function pathTo<Item>(
    nodes: readonly Item[],
    parentOf: readonly number[],
    nodeIndex: number,
): Item[] {
    const path: Item[] = [];
    let current = nodeIndex;
    while (current >= 0) {
        path.push(nodes[current] as Item);
        current = parentOf[current] as number;
    }
    path.reverse();

    return path;
}
