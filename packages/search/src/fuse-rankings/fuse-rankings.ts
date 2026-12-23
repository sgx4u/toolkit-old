import type {
    FuseRankingsArgumentsType,
    FuseRankingsEntryType,
    IterateeType,
} from "./fuse-rankings.type.js";

/**
 * Combines ranked lists into one by reciprocal rank fusion.
 *
 * The score of a key is the sum of `weight / (constant + rank)` over the lists
 * that hold it, with rank starting at 1. An item repeated inside one list
 * counts once, at its first rank. The item returned for a key is the first
 * occurrence across the lists, in list order. Results are ordered by score
 * from highest to lowest; equal scores keep that first-seen order. An empty
 * list of rankings, and lists that are all empty, give `[]`. The inputs are
 * not mutated.
 *
 * @throws {@link RangeError} When `constant` is not a finite number of at least 0.
 * @returns Entries `{ item, score }`, best first.
 * @example
 * fuseRankings({
 *     rankings: [[{ id: "a" }, { id: "b" }], [{ id: "b" }, { id: "c" }]],
 *     by: "id",
 * }).map((entry) => entry.item.id)
 * // ["b", "a", "c"]
 */
export function fuseRankings<Item>({
    rankings,
    by,
    constant = 60,
    weights,
}: FuseRankingsArgumentsType<Item>): FuseRankingsEntryType<Item>[] {
    if (!(constant >= 0 && constant < Infinity)) {
        throw new RangeError(
            `fuseRankings: constant must be a finite number of at least 0, received ${constant}`,
        );
    }

    const readKey = resolveIteratee(by);
    const itemByKey = new Map<unknown, Item>();
    const partsByKey = new Map<unknown, number[]>();
    const firstSeen: unknown[] = [];

    for (let listIndex = 0; listIndex < rankings.length; listIndex += 1) {
        const ranking = rankings[listIndex] as readonly Item[];
        const weight = weights?.[listIndex] ?? 1;
        const seen = new Set<unknown>();
        for (let index = 0; index < ranking.length; index += 1) {
            const item = ranking[index] as Item;
            const key = readKey(item, index, ranking);
            if (seen.has(key)) continue;

            seen.add(key);
            if (!itemByKey.has(key)) {
                itemByKey.set(key, item);
                firstSeen.push(key);
            }

            const part = weight / (constant + index + 1);
            const parts = partsByKey.get(key);
            if (parts === undefined) partsByKey.set(key, [part]);
            else parts.push(part);
        }
    }

    return firstSeen
        .map((key, order) => ({
            item: itemByKey.get(key) as Item,
            score: addInOrder(partsByKey.get(key) as number[]),
            order,
        }))
        .sort((left, right) => {
            if (left.score !== right.score) return right.score - left.score;

            return left.order - right.order;
        })
        .map(({ item, score }) => ({ item, score }));
}

/**
 * Adds the parts of a score from the smallest, so that the same ranks in
 * other lists give exactly the same score.
 */
function addInOrder(parts: number[]): number {
    return parts
        .sort((left, right) => left - right)
        .reduce((sum, part) => sum + part, 0);
}

/**
 * Turns an iteratee into a function. A property key reads that property; a
 * `null` or `undefined` item gives `undefined`.
 */
function resolveIteratee<Item, Result>(
    by: IterateeType<Item, Result>,
): (item: Item, index: number, array: readonly Item[]) => Result {
    if (typeof by === "function") return by;

    return (item: Item): Result =>
        (item as Record<PropertyKey, Result> | null | undefined)?.[
            by
        ] as Result;
}
