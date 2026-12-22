import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { parseObjectPath } from "../parse-object-path/parse-object-path.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { defineKey } from "../utils/safe-key.util.js";
import type { MaskValuesArgumentsType } from "./mask-values.type.js";

/**
 * Returns a copy of an object with the values at chosen keys or paths hidden, for logging.
 *
 * Only plain objects and arrays are searched: a class instance, a `Map` or a `Set` is copied by
 * reference with whatever it holds. Anything below 500 levels of nesting is masked. The result has
 * the input type, although a masked value is text.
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
        const isList = Array.isArray(node);
        if (!isList && !isPlainObject(node)) return node;
        if (open.has(node)) return open.get(node);
        if (path.length >= maxDepth) return mask;

        const target: object = isList ? [] : {};
        open.set(node, target);
        for (const [key, value] of Object.entries(node)) {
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

/** Gives two ways of writing the same path the same text. */
function toPathId(segments: readonly PathSegmentType[]): string {
    return JSON.stringify(segments.map(String));
}
