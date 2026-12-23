/** An object read from JSON, such as a schema or a part of a reply. */
export type NodeType = Record<string, unknown>;

/** Whether `value` is an object and not an array. */
export function isNode(value: unknown): value is NodeType {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The object, or an empty one. */
export function toNode(value: unknown): NodeType {
    return isNode(value) ? value : {};
}

/** The objects of a list, or none when it is not a list. */
export function toNodes(value: unknown): NodeType[] {
    return Array.isArray(value) ? value.filter(isNode) : [];
}

/** The text, or `""`. */
export function toText(value: unknown): string {
    return typeof value === "string" ? value : "";
}
