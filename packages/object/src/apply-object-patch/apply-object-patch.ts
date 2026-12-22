import { setPath } from "../set-path/set-path.js";
import { unsetPath } from "../unset-path/unset-path.js";
import type { ApplyObjectPatchArgumentsType } from "./apply-object-patch.type.js";

/**
 * Returns a copy of a value with a list of changes applied in order.
 *
 * A change with an empty path replaces the whole value. Writes and removals follow the rules of
 * `setPath` and `unsetPath`, so a change through `__proto__` is skipped. A change at or inside an
 * array item above index 100000 can be skipped too, without an error.
 *
 * @example
 * applyObjectPatch({ object: { a: 1 }, patch: [{ path: ["a"], kind: "changed", after: 2 }] });
 * // { a: 2 }
 *
 * @see {@link diffObjects}
 * @see {@link revertObjectPatch}
 */
export function applyObjectPatch<Source>({
    object,
    patch,
}: ApplyObjectPatchArgumentsType<Source>): Source {
    return patch.reduce<unknown>((result, { path, kind, after }) => {
        if (path.length === 0) return after;

        const target = result as object;

        return kind === "removed"
            ? unsetPath({ object: target, path })
            : setPath({ object: target, path, value: after });
    }, object) as Source;
}
