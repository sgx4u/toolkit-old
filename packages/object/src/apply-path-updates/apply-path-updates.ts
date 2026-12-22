import { setPath } from "../set-path/set-path.js";
import type { ApplyPathUpdatesArgumentsType } from "./apply-path-updates.type.js";

/**
 * Returns a copy of an object with several values written at their paths.
 *
 * The writes happen in key order and each follows the rules of `setPath`, so one that cannot be
 * written is skipped, such as one to an array index above 100000.
 *
 * @example
 * applyPathUpdates({ object: { a: 1 }, updates: { "b.c": 2, a: 3 } });
 * // { a: 3, b: { c: 2 } }
 *
 * @see {@link setPath}
 */
export function applyPathUpdates<Source extends object>({
    object,
    updates,
}: ApplyPathUpdatesArgumentsType<Source>): Source {
    return Object.entries(updates).reduce(
        (result, [path, value]) => setPath({ object: result, path, value }),
        object,
    );
}
