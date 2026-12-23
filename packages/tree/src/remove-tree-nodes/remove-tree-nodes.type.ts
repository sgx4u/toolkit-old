import type { TreeNodePositionType } from "../types/tree.type.js";

export type RemoveTreeNodesArgumentsType<Item> = {
    /** Roots of the forest. The forest is not mutated. */
    array: readonly Item[];
    /**
     * Reports whether a node is removed. It is called with the node and its
     * position in the input forest. A truthy result counts.
     */
    predicate: (node: Item, position: TreeNodePositionType<Item>) => unknown;
    /**
     * Property that holds a node's children when `getChildren` is omitted. The
     * result writes children under this property.
     *
     * @defaultValue `"children"`
     */
    childrenKey?: string;
    /**
     * Reads the children of a node. When set, `childrenKey` is ignored for
     * reading. A result that is not an array makes the node a leaf.
     */
    getChildren?: (node: Item) => readonly Item[] | undefined;
};
