import type {
    BuildTreeArgumentsType,
    BuildTreeNodeType,
} from "./build-tree.type.js";
import { readArrayArguments } from "../utils/arguments.util.js";

/**
 * Builds a forest from flat items that each name an id and a parent id.
 *
 * Each item becomes a new node with a children array. Siblings keep their
 * input order, and a parent may come after its child. An item whose parent id
 * is `null` or `undefined`, or whose parent id matches no item, is a root.
 * When two items share an id, a child of that id attaches to the first of
 * them, and every item still appears once. When parent ids form a cycle, each
 * item on the cycle is a root, and an item that only leads into the cycle
 * stays under its parent, so no item is dropped. An empty array gives `[]`. A
 * bare array is the same as `{ array }`. The depth of the forest is not
 * limited by the call stack. The input is not mutated.
 *
 * @returns The roots of the forest, in input order.
 * @example
 * buildTree([
 *     { id: 1, parentId: null },
 *     { id: 2, parentId: 1 },
 *     { id: 3, parentId: null },
 * ])
 * // [{ id: 1, parentId: null, children: [{ id: 2, parentId: 1, children: [] }] }, { id: 3, parentId: null, children: [] }]
 * @see {@link flattenTree} Lists every node of a forest in depth-first pre-order.
 * @see {@link filterTree} Keeps matching nodes of a forest and their ancestors.
 * @see {@link findTreePath} Returns the path to the first matching node.
 * @see {@link mapTree} Maps every node and keeps the same shape.
 * @see {@link sortTopologically} Orders items by the keys they depend on.
 */
export function buildTree<Item>(
    array: readonly Item[],
): BuildTreeNodeType<Item>[];
export function buildTree<Item, ChildrenKey extends string = "children">(
    buildTreeArguments: BuildTreeArgumentsType<Item, ChildrenKey>,
): BuildTreeNodeType<Item, ChildrenKey>[];
export function buildTree<Item, ChildrenKey extends string = "children">(
    input: readonly Item[] | BuildTreeArgumentsType<Item, ChildrenKey>,
): BuildTreeNodeType<Item, ChildrenKey>[] {
    const {
        array,
        idKey = "id",
        parentIdKey = "parentId",
        childrenKey = "children" as ChildrenKey,
        getId = (item: Item): unknown =>
            (item as Record<string, unknown>)[idKey],
        getParentId = (item: Item): unknown =>
            (item as Record<string, unknown>)[parentIdKey],
    } = readArrayArguments<BuildTreeArgumentsType<Item, ChildrenKey>>(input);

    const nodes: BuildTreeNodeType<Item, ChildrenKey>[] = [];
    const indexById = new Map<unknown, number>();
    const parentOf: number[] = [];

    for (let index = 0; index < array.length; index += 1) {
        const item = array[index] as Item;
        nodes.push(copyNode(item, childrenKey));
        const id = getId(item);
        if (!indexById.has(id)) indexById.set(id, index);
    }

    for (let index = 0; index < array.length; index += 1) {
        parentOf.push(
            readParentIndex(getParentId(array[index] as Item), indexById),
        );
    }

    const onCycle = markCycleItems(parentOf);
    const roots: BuildTreeNodeType<Item, ChildrenKey>[] = [];
    for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index] as BuildTreeNodeType<Item, ChildrenKey>;
        const parentIndex = parentOf[index] as number;
        if (parentIndex < 0 || onCycle[index] === 1) {
            roots.push(node);
        } else {
            (nodes[parentIndex] as BuildTreeNodeType<Item, ChildrenKey>)[
                childrenKey
            ].push(node);
        }
    }

    return roots;
}

/** Copies an item into a node with an empty children array. */
function copyNode<Item, ChildrenKey extends string>(
    item: Item,
    childrenKey: ChildrenKey,
): BuildTreeNodeType<Item, ChildrenKey> {
    return {
        ...(item as object),
        [childrenKey]: [],
    } as BuildTreeNodeType<Item, ChildrenKey>;
}

/** Index of the first item with `parentId`, or `-1` when there is no parent. */
function readParentIndex(
    parentId: unknown,
    indexById: Map<unknown, number>,
): number {
    if (parentId === null || parentId === undefined) return -1;

    return indexById.get(parentId) ?? -1;
}

/** Marks every item that is its own ancestor, without recursion. */
function markCycleItems(parentOf: readonly number[]): Uint8Array {
    const state = new Uint8Array(parentOf.length);
    const onCycle = new Uint8Array(parentOf.length);
    for (let start = 0; start < parentOf.length; start += 1) {
        if (state[start] !== 0) continue;

        const path: number[] = [];
        let current = start;
        while (current >= 0 && state[current] === 0) {
            state[current] = 1;
            path.push(current);
            current = parentOf[current] as number;
        }

        if (current >= 0 && state[current] === 1) {
            let marking = false;
            for (const node of path) {
                if (node === current) marking = true;
                if (marking) onCycle[node] = 1;
            }
        }

        for (const node of path) state[node] = 2;
    }

    return onCycle;
}
