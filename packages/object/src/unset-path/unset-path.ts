import { parseObjectPath } from "../parse-object-path/parse-object-path.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { readPath } from "../utils/read-path.util.js";
import { isUnsafeKey } from "../utils/safe-key.util.js";
import { copyContainer, writePath } from "../utils/write-path.util.js";
import type { UnsetPathArgumentsType } from "./unset-path.type.js";

/**
 * Returns a copy of an object without the value at a path.
 *
 * An array item is removed and the later items move down. The input comes back unchanged when the
 * path is missing or empty, goes into a value that is not a plain object or array, or holds
 * `__proto__`, or names the `length` of an array. It also comes back unchanged when the part before
 * the last segment is longer than 500 segments or goes through an array index above 100000, even
 * for an item that exists.
 *
 * @example
 * unsetPath({ object: { a: { b: 1, c: 2 } }, path: "a.b" });
 * // { a: { c: 2 } }
 *
 * @see {@link setPath}
 * @see {@link omitPaths}
 */
export function unsetPath<Source extends object>({
    object,
    path,
}: UnsetPathArgumentsType<Source>): Source {
    const segments = parseObjectPath(path);
    if (segments.some(isUnsafeKey) || !readPath(object, segments).found) {
        return object;
    }

    const parentPath = segments.slice(0, -1);
    const parent =
        parentPath.length === 0 ? object : readPath(object, parentPath).value;
    const smaller = removeKey(parent, segments[segments.length - 1]!);
    if (smaller === undefined) return object;
    if (parentPath.length === 0) return smaller as Source;

    const root = copyContainer(object, "");
    const written =
        root !== undefined &&
        writePath({
            root,
            segments: parentPath,
            value: smaller,
            owned: new WeakSet(),
        });

    return written ? (root as Source) : object;
}

/** Returns a copy of a container without one key, or `undefined` when it cannot be removed. */
function removeKey(
    container: unknown,
    key: PathSegmentType,
): object | undefined {
    const copy = copyContainer(container, key);
    if (Array.isArray(copy)) {
        if (key === "length") return undefined;
        copy.splice(Number(key), 1);
    } else if (copy !== undefined) {
        Reflect.deleteProperty(copy, key);
    }

    return copy;
}
