import { maxArrayIndex, maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { defineKey, isUnsafeKey } from "./safe-key.util.js";

/**
 * Writes `value` at `segments` under `root`, which is changed in place, and copies every nested
 * container that is not in `owned` before writing into it.
 */
export function writePath({
    root,
    segments,
    value,
    owned,
}: {
    root: object;
    segments: readonly PathSegmentType[];
    value: unknown;
    owned: WeakSet<object>;
}): boolean {
    if (segments.length === 0 || segments.length > maxDepth) return false;
    if (segments.some(isUnsafeKey)) return false;

    return writeSegment(root, 0);

    /** Writes the segment at `index` into `container`, and reports whether the path was written. */
    function writeSegment(container: object, index: number): boolean {
        const key = segments[index]!;
        // Writing `length` would resize the array, or throw for a value that is not a length.
        if (
            Array.isArray(container) &&
            (key === "length" || Number(key) > maxArrayIndex)
        ) {
            return false;
        }

        if (index === segments.length - 1) {
            defineOrAssign(container, key, value);
            return true;
        }

        const child = Object.hasOwn(container, key)
            ? (container as Record<PathSegmentType, unknown>)[key]
            : undefined;
        const next =
            typeof child === "object" && child !== null && owned.has(child)
                ? child
                : copyContainer(child, segments[index + 1]!);
        if (next === undefined || !writeSegment(next, index + 1)) return false;

        owned.add(next);
        defineOrAssign(container, key, next);
        return true;
    }
}

/**
 * Returns a shallow copy of a plain object or an array, an empty container for a missing or plain
 * value, and `undefined` for any other object, which a path does not go into.
 */
export function copyContainer(
    value: unknown,
    nextSegment: PathSegmentType,
): object | undefined {
    if (Array.isArray(value)) return value.slice();
    if (isPlainObject(value)) return { ...value };
    if (typeof value === "function") return undefined;
    if (typeof value === "object" && value !== null) return undefined;

    return typeof nextSegment === "number" ? [] : {};
}

/** Assigns an array item or property, keeping the `length` behaviour of arrays. */
function defineOrAssign(
    container: object,
    key: PathSegmentType,
    value: unknown,
): void {
    if (Array.isArray(container)) {
        (container as unknown as Record<PathSegmentType, unknown>)[key] = value;
    } else {
        defineKey(container, key, value);
    }
}
