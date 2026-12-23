import { maxArrayIndex, maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { defineKey, isUnsafeKey } from "./safe-key.util.js";

/**
 * Writes `value` at `segments` under `root`, which is changed in place, and copies every nested
 * container that is not in `owned` before writing into it. Nothing is copied or changed when the
 * path cannot be written.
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
    if (!canWrite(root, segments)) return false;

    let container = root;
    for (const [index, key] of segments.slice(0, -1).entries()) {
        container = ownChild(container, key, segments[index + 1]!, owned);
    }

    defineOrAssign(container, segments[segments.length - 1]!, value);
    return true;
}

/**
 * Returns `target` with `value` written at `segments`, copying each container that is not in
 * `owned` once. `target` itself comes back when the path cannot be written.
 */
export function writeInCopy({
    target,
    segments,
    value,
    owned,
}: {
    target: unknown;
    segments: readonly PathSegmentType[];
    value: unknown;
    owned: WeakSet<object>;
}): unknown {
    const start = isContainer(target)
        ? target
        : copyContainer(target, segments[0] ?? "");
    if (start === undefined || !canWrite(start, segments)) return target;

    const root = owned.has(start) ? start : copyContainer(start, "")!;
    owned.add(root);
    writePath({ root, segments, value, owned });

    return root;
}

/**
 * Returns `target` without the value at `segments`, copying each container that is not in `owned`
 * once. `target` itself comes back when the path cannot be removed.
 */
export function removeInCopy({
    target,
    segments,
    owned,
}: {
    target: unknown;
    segments: readonly PathSegmentType[];
    owned: WeakSet<object>;
}): unknown {
    if (!canRemove(target, segments)) return target;

    const start = target as object;
    const root = owned.has(start) ? start : copyContainer(start, "")!;
    owned.add(root);

    let container = root;
    for (const [index, key] of segments.slice(0, -1).entries()) {
        container = ownChild(container, key, segments[index + 1]!, owned);
    }

    const last = segments[segments.length - 1]!;
    if (Array.isArray(container)) container.splice(Number(last), 1);
    else Reflect.deleteProperty(container, last);

    return root;
}

/**
 * Says whether the value at `segments` can be removed: it exists, every step is a plain object or
 * array, and an array is only entered or shortened by an index.
 */
export function canRemove(
    target: unknown,
    segments: readonly PathSegmentType[],
): boolean {
    if (segments.length === 0 || segments.length > maxDepth + 1) return false;
    if (segments.some(isUnsafeKey)) return false;

    let value = target;
    return segments.every((key, index) => {
        if (!isContainer(value) || !Object.hasOwn(value, key)) return false;
        if (Array.isArray(value)) {
            const position = Number(key);
            const isLast = index === segments.length - 1;
            if (String(position >>> 0) !== String(key)) return false;
            if (!isLast && position > maxArrayIndex) return false;
        }

        value = (value as Record<PathSegmentType, unknown>)[key];
        return true;
    });
}

/** Says whether every step of a path can be written, without changing anything. */
function canWrite(root: object, segments: readonly PathSegmentType[]): boolean {
    if (segments.length === 0 || segments.length > maxDepth) return false;
    if (segments.some(isUnsafeKey)) return false;

    let container: object | undefined = root;
    return segments.every((key, index) => {
        // Writing `length` would resize the array, or throw for a value that is not a length.
        if (
            Array.isArray(container) &&
            (key === "length" || Number(key) > maxArrayIndex)
        ) {
            return false;
        }

        if (index === segments.length - 1) return true;

        const child: unknown = Object.hasOwn(container!, key)
            ? (container as Record<PathSegmentType, unknown>)[key]
            : undefined;
        container = isContainer(child)
            ? child
            : copyContainer(child, segments[index + 1]!);

        return container !== undefined;
    });
}

/** Returns the child at `key` as a container that may be changed, copying it at most once. */
function ownChild(
    container: object,
    key: PathSegmentType,
    nextSegment: PathSegmentType,
    owned: WeakSet<object>,
): object {
    const child = Object.hasOwn(container, key)
        ? (container as Record<PathSegmentType, unknown>)[key]
        : undefined;
    if (isContainer(child) && owned.has(child)) return child;

    const copy = copyContainer(child, nextSegment)!;
    owned.add(copy);
    defineOrAssign(container, key, copy);

    return copy;
}

/** Says whether a path can go into a value: a plain object or an array. */
function isContainer(value: unknown): value is object {
    return Array.isArray(value) || isPlainObject(value);
}

/**
 * Returns a shallow copy of a plain object or an array, an empty container for a missing or plain
 * value, and `undefined` for any other object, which a path does not go into.
 */
function copyContainer(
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
