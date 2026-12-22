import type { FilterTreeArgumentsType } from "./filter-tree.type.js";

/**
 * Filters a forest, keeping the ancestors of every match.
 *
 * A node stays when it matches, when a descendant matches, or, with
 * `keepDescendants`, when an ancestor matches. Siblings keep their order.
 * Every kept node is a shallow copy with a new children array, so the input
 * nodes are not mutated and are not the objects in the result. A node whose
 * children are missing or not an array is a leaf. An empty forest, and a
 * forest with no match, give `[]`. The walk uses its own stack, so a tree of
 * 100,000 levels does not overflow the call stack. A forest that contains
 * itself is not detected, so the walk does not end.
 *
 * @example
 * filterTree({
 *     array: [{ id: 1, children: [{ id: 2 }, { id: 3 }] }],
 *     predicate: (node) => node.id === 2,
 * })
 * // [{ id: 1, children: [{ id: 2, children: [] }] }]
 * @see {@link flattenTree} Lists every node of a forest in depth-first pre-order.
 * @see {@link findTreePath} Returns the path to the first matching node.
 * @see {@link buildTree} Builds a forest from flat items with an id and a parent id.
 * @see {@link mapTree} Maps every node and keeps the same shape.
 */
export function filterTree<Item>({
    array,
    predicate,
    childrenKey = "children",
    getChildren,
    keepDescendants = false,
}: FilterTreeArgumentsType<Item>): Item[] {
    const readChildren =
        getChildren ??
        ((node: Item): unknown =>
            (node as Record<string, unknown>)[childrenKey]);
    const nodes: Item[] = [];
    const parentOf: number[] = [];
    const childrenOf: number[][] = [];
    const rootIndexes: number[] = [];
    const pending: { node: Item; parent: number }[] = [];
    for (let index = array.length - 1; index >= 0; index -= 1) {
        pending.push({ node: array[index] as Item, parent: -1 });
    }

    while (pending.length > 0) {
        const { node, parent } = pending.pop() as {
            node: Item;
            parent: number;
        };
        const index = nodes.length;
        nodes.push(node);
        parentOf.push(parent);
        childrenOf.push([]);
        if (parent >= 0) childrenOf[parent]?.push(index);
        else rootIndexes.push(index);

        const children = readChildren(node);
        if (!Array.isArray(children)) continue;

        for (
            let childIndex = children.length - 1;
            childIndex >= 0;
            childIndex -= 1
        ) {
            pending.push({
                node: children[childIndex] as Item,
                parent: index,
            });
        }
    }

    const matched = nodes.map((node) => Boolean(predicate(node)));
    const underMatch = matched.slice();
    if (keepDescendants) {
        for (let index = 0; index < nodes.length; index += 1) {
            const parent = parentOf[index] as number;
            if (parent >= 0 && underMatch[parent]) underMatch[index] = true;
        }
    }

    const kept = underMatch.slice();
    for (let index = nodes.length - 1; index >= 0; index -= 1) {
        if (!kept[index]) continue;

        const parent = parentOf[index] as number;
        if (parent >= 0) kept[parent] = true;
    }

    const copies: (Item | undefined)[] = nodes.map(() => undefined);
    for (let index = nodes.length - 1; index >= 0; index -= 1) {
        if (!kept[index]) continue;

        const children: Item[] = [];
        for (const child of childrenOf[index] as number[]) {
            if (kept[child]) children.push(copies[child] as Item);
        }

        copies[index] = {
            ...(nodes[index] as object),
            [childrenKey]: children,
        } as Item;
    }

    const result: Item[] = [];
    for (const index of rootIndexes) {
        if (kept[index]) result.push(copies[index] as Item);
    }

    return result;
}
