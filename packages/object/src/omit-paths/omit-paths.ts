import { parseObjectPath } from "../parse-object-path/parse-object-path.js";
import type { PickPathsArgumentsType } from "../pick-paths/pick-paths.type.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { unsetPath } from "../unset-path/unset-path.js";

/**
 * Copies an object without the listed paths.
 *
 * Array indexes mean positions in the input, so removing `"list[0]"` and `"list[1]"` removes the
 * first two items. A path that `unsetPath` cannot remove is ignored.
 *
 * @example
 * omitPaths({ object: { user: { name: "Ann", key: "x" } }, paths: ["user.key"] });
 * // { user: { name: "Ann" } }
 *
 * @see {@link pickPaths}
 * @see {@link unsetPath}
 */
export function omitPaths<Source extends object>({
    object,
    paths,
}: PickPathsArgumentsType<Source>): Source {
    const unique = new Map(
        paths.map((path) => {
            const segments = parseObjectPath(path);
            return [JSON.stringify(segments.map(String)), segments];
        }),
    );

    // Later array items and deeper paths go first, so no removal moves a path still to be removed.
    return [...unique.values()]
        .sort(compareForRemoval)
        .reduce((result, path) => unsetPath({ object: result, path }), object);
}

/** Orders paths from the last position to the first, and a longer path before its own start. */
function compareForRemoval(
    first: readonly PathSegmentType[],
    second: readonly PathSegmentType[],
): number {
    for (let index = 0; index < first.length; index += 1) {
        if (index >= second.length) break;

        const left = String(first[index]);
        const right = String(second[index]);
        if (left !== right) {
            return right.localeCompare(left, "en", { numeric: true });
        }
    }

    return second.length - first.length;
}
