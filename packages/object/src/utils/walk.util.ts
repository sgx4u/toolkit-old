import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { createLoopTracker } from "./loop-tracker.util.js";
import { readOwn } from "./read-own.util.js";

/**
 * Visits every value inside the plain objects and arrays of `root`, parents before children, until
 * `visit` returns `true`. Data with loops is walked as `createLoopTracker` says. A class instance
 * given as `root` is read by its own properties.
 */
export function walkValues(
    root: unknown,
    visit: (value: unknown, path: PathSegmentType[]) => boolean,
): void {
    const tracker = createLoopTracker();
    walk(typeof root === "object" && root !== null ? readOwn(root) : root, []);

    /** Visits the children of `node`, and reports whether the walk was stopped. */
    function walk(node: unknown, path: PathSegmentType[]): boolean {
        const isList = Array.isArray(node);
        if (!isList && !isPlainObject(node)) return false;
        if (path.length >= maxDepth || !tracker.enter(node)) return false;

        for (const [key, child] of Object.entries(node)) {
            const childPath = [...path, isList ? Number(key) : key];
            if (visit(child, childPath) || walk(child, childPath)) return true;
        }

        tracker.leave();
        return false;
    }
}
