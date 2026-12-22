import { maximumDepth } from "../constants/depth.constant.js";
import { isObjectValue } from "../utils/json-data.util.js";
import type { ApplyJsonMergePatchArgumentsType } from "./apply-json-merge-patch.type.js";

/**
 * Applies an RFC 7396 JSON Merge Patch and returns the edited document.
 *
 * An object patch is merged key by key, and a `null` in it removes that key.
 * Any other patch, an array included, replaces what was there. `__proto__` keys
 * are ignored. The input is not changed; parts the patch does not touch are
 * shared with it. Below 500 levels, a patch value replaces instead of merging.
 *
 * @example
 * applyJsonMergePatch({ document: { a: 1, b: 2 }, patch: { a: null, c: 3 } }); // { b: 2, c: 3 }
 * @see {@link createJsonMergePatch}
 */
export function applyJsonMergePatch({
    document,
    patch,
}: ApplyJsonMergePatchArgumentsType): unknown {
    return merge(document, patch, 0);
}

/** Merges one level. */
function merge(target: unknown, patch: unknown, depth: number): unknown {
    if (!isObjectValue(patch) || depth >= maximumDepth) return patch;

    const result: Record<string, unknown> = isObjectValue(target)
        ? { ...target }
        : {};
    for (const [key, value] of Object.entries(patch)) {
        if (key === "__proto__") continue;

        if (value === null) {
            delete result[key];
        } else {
            const current = Object.hasOwn(result, key)
                ? result[key]
                : undefined;
            result[key] = merge(current, value, depth + 1);
        }
    }

    return result;
}
