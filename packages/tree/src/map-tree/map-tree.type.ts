import type { TreeNodePositionType } from "../types/tree.type.js";

export type MapTreeArgumentsType<Item, Result> = {
    /** Roots of the forest. The forest is not mutated. */
    array: readonly Item[];
    /**
     * Returns the node that replaces one input node. It is called with the
     * node and its position. The result writes children under `childrenKey`.
     */
    mapper: (node: Item, position: TreeNodePositionType<Item>) => Result;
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
