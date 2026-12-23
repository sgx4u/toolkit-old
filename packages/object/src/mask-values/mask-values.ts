import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { parseObjectPath } from "../parse-object-path/parse-object-path.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { readOwn } from "../utils/read-own.util.js";
import { defineKey } from "../utils/safe-key.util.js";
import type { MaskValuesArgumentsType } from "./mask-values.type.js";

/**
 * Returns a copy of an object with the values at chosen keys or paths hidden, for logging.
 *
 * Plain objects, arrays and class instances are searched. A class instance becomes a plain object:
 * of what its `toJSON` method returns when it has one, as `JSON.stringify` would write it, and else
 * of its own properties, with `name`, `message` and `stack` for an `Error`. An instance with no own
 * properties, such as a `Map`, a `Set` or a `Date`, and a typed array are copied by reference with
 * whatever they hold. Anything below 500 levels of nesting is masked. The result has the input
 * type, although a masked value is text and an instance is a plain object.
 *
 * @example
 * maskValues({ object: { user: "ann", auth: { token: "abc" } }, keys: ["token"] });
 * // { user: "ann", auth: { token: "***" } }
 *
 * @example
 * maskValues({ object: { card: ["4111", "x"] }, paths: ["card[0]"], mask: "-" });
 * // { card: ["-", "x"] }
 */
export function maskValues<Source extends object>({
    object,
    keys = [],
    paths = [],
    mask = "***",
}: MaskValuesArgumentsType<Source>): Source {
    const maskedKeys = new Set(keys);
    const maskedPaths = new Set(
        paths.map((path) => toPathId(parseObjectPath(path))),
    );
    const open = new Map<unknown, unknown>();

    return copy(object, []) as Source;

    /** Copies one value, replacing what the keys and paths name. */
    function copy(node: unknown, path: readonly PathSegmentType[]): unknown {
        if (open.has(node)) return open.get(node);

        const source = toSearchable(node);
        if (source === undefined) return node;
        if (path.length >= maxDepth) return mask;

        const isList = Array.isArray(source);

        const target: object = isList ? [] : {};
        open.set(node, target);
        for (const [key, value] of Object.entries(source)) {
            const childPath = [...path, key];
            const masked =
                (!isList && maskedKeys.has(key)) ||
                maskedPaths.has(toPathId(childPath));
            defineKey(target, key, masked ? mask : copy(value, childPath));
        }

        open.delete(node);
        return target;
    }
}

/** Returns what is searched for masked values, or nothing for a value taken as it is. */
function toSearchable(node: unknown): object | undefined {
    if (Array.isArray(node) || isPlainObject(node)) return node;
    if (typeof node !== "object" || node === null) return undefined;
    if (ArrayBuffer.isView(node)) return undefined;

    const { toJSON } = node as { toJSON?: () => unknown };
    if (typeof toJSON === "function") {
        const written = toJSON.call(node);
        if (typeof written !== "object" || written === null) return undefined;
        if (written !== node) return readOwn(written);
    }

    if (node instanceof Error) {
        const { name, message, stack } = node;
        return { ...node, name, message, stack };
    }

    return Object.keys(node).length > 0 ? readOwn(node) : undefined;
}

/** Gives two ways of writing the same path the same text. */
function toPathId(segments: readonly PathSegmentType[]): string {
    return JSON.stringify(segments.map(String));
}
