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
 * of its own properties, with `name`, `message`, `stack`, `cause` and `errors` for an `Error`. When
 * `toJSON` returns text or another plain value, that value takes the place of the instance. An
 * instance with no own properties, such as a `Map`, a `Set` or a `Date`, and a typed array are
 * copied by reference with whatever they hold. An object met twice is copied once, except along a
 * masked path, so a value that contains itself points to its copy. Anything below 500 levels of nesting is masked. The result has the input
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
    const maskedPaths = new Set<string>();
    // Every start of a masked path: only there does the path decide what a copy holds.
    const pathStarts = new Set<string>();
    for (const path of paths) {
        const segments = parseObjectPath(path);
        maskedPaths.add(toPathId(segments));
        // Nothing below the depth limit is read, so a longer start never matters.
        const end = Math.min(segments.length, maxDepth);
        for (let length = 0; length < end; length += 1) {
            pathStarts.add(toPathId(segments.slice(0, length)));
        }
    }

    const copies = new Map<unknown, unknown>();

    return copy(object, 0, []) as Source;

    /** Copies one value. `path` is left out below the reach of every masked path. */
    function copy(
        node: unknown,
        depth: number,
        path?: readonly PathSegmentType[],
    ): unknown {
        const isOnPath = path !== undefined && pathStarts.has(toPathId(path));
        if (!isOnPath && copies.has(node)) return copies.get(node);

        const { search, keep } = toSearchable(node);
        if (search === undefined) return keep;
        if (depth >= maxDepth) return mask;

        const isList = Array.isArray(search);
        const target: object = isList ? [] : {};
        if (!isOnPath) copies.set(node, target);
        for (const [key, value] of Object.entries(search)) {
            const childPath = isOnPath ? [...path, key] : undefined;
            const masked =
                (!isList && maskedKeys.has(key)) ||
                (childPath !== undefined &&
                    maskedPaths.has(toPathId(childPath)));
            defineKey(
                target,
                key,
                masked ? mask : copy(value, depth + 1, childPath),
            );
        }

        return target;
    }
}

/** Returns what is searched for masked values, or else what goes into the copy as it is. */
function toSearchable(node: unknown): { search?: object; keep?: unknown } {
    if (Array.isArray(node) || isPlainObject(node)) return { search: node };
    if (typeof node !== "object" || node === null) return { keep: node };
    if (ArrayBuffer.isView(node)) return { keep: node };

    const hasOwnKeys = Object.keys(node).length > 0;
    const { toJSON } = node as { toJSON?: () => unknown };
    if (typeof toJSON === "function") {
        const written = toJSON.call(node);
        if (typeof written !== "object" || written === null) {
            // The instance itself would still show its own properties.
            return { keep: hasOwnKeys ? written : node };
        }

        if (written !== node) return { search: readOwn(written) };
    }

    if (node instanceof Error) return { search: readError(node) };

    return hasOwnKeys ? { search: readOwn(node) } : { keep: node };
}

/** Reads an error with the properties that are not enumerable: its text, cause and inner errors. */
function readError(error: Error): object {
    const { name, message, stack } = error;
    const inner = ["cause", "errors"]
        .filter((key) => Object.hasOwn(error, key))
        .map((key) => [
            key,
            (error as unknown as Record<string, unknown>)[key],
        ]);

    return { ...error, ...Object.fromEntries(inner), name, message, stack };
}

/** Gives two ways of writing the same path the same text. */
function toPathId(segments: readonly PathSegmentType[]): string {
    return JSON.stringify(segments.map(String));
}
