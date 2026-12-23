import { maxDepth } from "../constants/limit.constant.js";
import { parseObjectPath } from "../parse-object-path/parse-object-path.js";
import type { DeepPartialType } from "../types/deep-partial.type.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { readPath } from "../utils/read-path.util.js";
import { defineKey, isUnsafeKey } from "../utils/safe-key.util.js";
import type { PickPathsArgumentsType } from "./pick-paths.type.js";

/**
 * Copies only the listed paths of an object, keeping their nesting.
 *
 * A missing path is left out. An array item keeps its index, so earlier positions can be empty. A
 * path that holds `__proto__` is skipped.
 *
 * @example
 * pickPaths({ object: { user: { name: "Ann", key: "x" }, n: 1 }, paths: ["user.name"] });
 * // { user: { name: "Ann" } }
 *
 * @see {@link omitPaths}
 * @see {@link pick}
 */
export function pickPaths<Source extends object>({
    object,
    paths,
}: PickPathsArgumentsType<Source>): DeepPartialType<Source, undefined> {
    const result = emptyLike(object);
    const created = new WeakSet<object>([result]);
    for (const path of paths) {
        copyPath({
            source: object,
            result,
            segments: parseObjectPath(path),
            created,
        });
    }

    return result as DeepPartialType<Source, undefined>;
}

/** Copies one path from `source` into `result`, creating containers shaped like the source ones. */
function copyPath({
    source,
    result,
    segments,
    created,
}: {
    source: object;
    result: object;
    segments: readonly PathSegmentType[];
    created: WeakSet<object>;
}): void {
    if (segments.length > maxDepth || segments.some(isUnsafeKey)) return;
    if (!readPath(source, segments).found) return;

    let from = source as Record<PathSegmentType, unknown>;
    let into = result as Record<PathSegmentType, unknown>;
    for (const [index, key] of segments.entries()) {
        // Writing `length` would resize a picked array.
        if (Array.isArray(into) && key === "length") return;

        if (index === segments.length - 1) {
            defineKey(into, key, from[key]);
            return;
        }

        from = from[key] as Record<PathSegmentType, unknown>;
        if (!Object.hasOwn(into, key)) {
            const child = emptyLike(from);
            created.add(child);
            defineKey(into, key, child);
        }

        into = into[key] as Record<PathSegmentType, unknown>;
        // An earlier path already took this whole value.
        if (!created.has(into)) return;
    }
}

/** Returns an empty array for an array and an empty object for anything else. */
function emptyLike(value: unknown): object {
    return Array.isArray(value) ? [] : {};
}
