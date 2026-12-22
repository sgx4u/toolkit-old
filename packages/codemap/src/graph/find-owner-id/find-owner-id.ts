import type { GraphTreeType } from "../build-tree/build-tree.type.js";

/**
 * The class a class member belongs to: the id without its last name, when that
 * is a declaration of the map.
 */
export function findOwnerId(
    id: string,
    tree: Pick<GraphTreeType, "parents">,
): string | undefined {
    const end = id.lastIndexOf(".");
    if (end <= id.indexOf("#") || !id.includes("#")) {
        return undefined;
    }
    const ownerId = id.slice(0, end);
    return tree.parents.has(ownerId) ? ownerId : undefined;
}
