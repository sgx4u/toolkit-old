import type { MapTreeArgumentsType } from "./map-tree.type.js";

/**
 * Maps every node of a forest and keeps the same shape.
 *
 * Each node of the result is a shallow copy of what `mapper` returned, with a
 * new children array, so the input nodes are not mutated and are not the
 * objects in the result. Siblings keep their order. A node whose children are
 * missing or not an array is a leaf. An empty forest gives `[]`. The walk uses
 * its own stack, so a tree of 100,000 levels does not overflow the call stack.
 * A forest that contains itself is not detected, so the walk does not end.
 *
 * @example
 * mapTree({
 *     array: [{ id: 1, children: [{ id: 2 }] }],
 *     mapper: (node) => ({ id: node.id * 10 }),
 * })
 * // [{ id: 10, children: [{ id: 20, children: [] }] }]
 * @see {@link filterTree} Keeps matching nodes and their ancestors.
 * @see {@link flattenTree} Lists every node of a forest in depth-first pre-order.
 * @see {@link findTreePath} Returns the path to the first matching node.
 * @see {@link buildTree} Builds a forest from flat items with an id and a parent id.
 */
export function mapTree<Item, Result>({
    array,
    mapper,
    childrenKey = "children",
    getChildren,
}: MapTreeArgumentsType<Item, Result>): Result[] {
    const readChildren =
        getChildren ??
        ((node: Item): unknown =>
            (node as Record<string, unknown>)[childrenKey]);
    const nodes: Item[] = [];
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

    const mapped = nodes.map((node) => mapper(node));
    const copies: (Result | undefined)[] = nodes.map(() => undefined);
    for (let index = nodes.length - 1; index >= 0; index -= 1) {
        const children: Result[] = [];
        for (const child of childrenOf[index] as number[]) {
            children.push(copies[child] as Result);
        }

        copies[index] = {
            ...(mapped[index] as object),
            [childrenKey]: children,
        } as Result;
    }

    const result: Result[] = [];
    for (const index of rootIndexes) {
        result.push(copies[index] as Result);
    }

    return result;
}
