import path from "node:path";
import { toRepoPath } from "../../extract/to-repo-path/to-repo-path.js";
import { compareCodeUnits } from "../../utils/compare-code-units.util.js";
import type { FoundNodeType } from "./find-node-id.type.js";

/** How many ids an unknown name suggests. */
const SUGGESTION_COUNT = 3;

/** The most characters of a name that are compared, so a long one stays fast. */
const COMPARED_LENGTH = 200;

/**
 * Finds the node a typed name means: an id as written, or a path from the
 * working folder, with `#Name` for a declaration. `aliases` are further names,
 * each with the id it stands for.
 */
export function findNodeId(options: {
    name: string;
    ids: ReadonlySet<string>;
    root: string;
    cwd: string;
    aliases?: ReadonlyMap<string, string>;
}): FoundNodeType {
    const {
        name,
        ids,
        root,
        cwd,
        aliases = new Map<string, string>(),
    } = options;
    if (ids.has(name)) {
        return { id: name };
    }

    const [file = "", ...rest] = name.replaceAll("\\", "/").split("#");
    const suffix = rest.length === 0 ? "" : `#${rest.join("#")}`;
    const candidates = [
        `${file.replace(/^\.\//u, "")}${suffix}`,
        `${toRepoPath({ root, filePath: path.resolve(cwd, file) }) ?? ""}${suffix}`,
    ];
    const id =
        candidates.find((candidate) => ids.has(candidate)) ??
        candidates.map((candidate) => aliases.get(candidate)).find(Boolean);

    return id === undefined
        ? { id: undefined, closest: findClosestIds(name, ids) }
        : { id };
}

/**
 * The ids nearest to a name: first those whose last part is the name in any
 * case, then those that hold it, then those spelled most like it.
 */
function findClosestIds(name: string, ids: ReadonlySet<string>): string[] {
    const query = name.slice(0, COMPARED_LENGTH).toLowerCase();
    const queryPart = readLastPart(query);

    return [...ids]
        .map((id) => {
            const lower = id.toLowerCase();
            const part = readLastPart(lower);
            const tier = part === queryPart ? 0 : lower.includes(query) ? 1 : 2;
            return {
                id,
                tier,
                distance:
                    tier === 2
                        ? countEdits(queryPart, part)
                        : countEdits(query, lower),
            };
        })
        .sort(
            (left, right) =>
                left.tier - right.tier ||
                left.distance - right.distance ||
                compareCodeUnits(left.id, right.id),
        )
        .slice(0, SUGGESTION_COUNT)
        .map(({ id }) => id);
}

/** The name after `#` or after the last `/`. */
function readLastPart(id: string): string {
    return id.slice(Math.max(id.lastIndexOf("#"), id.lastIndexOf("/")) + 1);
}

/** The Levenshtein distance between two texts. */
function countEdits(left: string, right: string): number {
    const row = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let i = 1; i <= left.length; i += 1) {
        let diagonal = row[0] as number;
        row[0] = i;
        for (let j = 1; j <= right.length; j += 1) {
            const above = row[j] as number;
            row[j] = Math.min(
                above + 1,
                (row[j - 1] as number) + 1,
                diagonal + (left[i - 1] === right[j - 1] ? 0 : 1),
            );
            diagonal = above;
        }
    }
    return row[right.length] as number;
}
