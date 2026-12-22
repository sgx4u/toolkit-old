import type {
    FuseRankingsArgumentsType,
    FuseRankingsEntryType,
} from "./fuse-rankings.type.js";
import { resolveIteratee } from "../utils/iteratee.util.js";
import { numberError } from "../utils/number.util.js";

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
 * @see {@link getRanks} Returns the rank of each item of one array.
 * @see {@link sortBy} Sorts one array by keys.
 */
export function fuseRankings<Item>({
    rankings,
    by,
    constant = 60,
    weights,
}: FuseRankingsArgumentsType<Item>): FuseRankingsEntryType<Item>[] {
    if (!(constant >= 0 && constant < Infinity)) {
        throw numberError(
            { functionName: "fuseRankings", name: "constant", value: constant },
            "a finite number of at least 0",
        );
    }

    const readKey = resolveIteratee(by);
    const itemByKey = new Map<unknown, Item>();
    const scoreByKey = new Map<unknown, number>();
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

            const rank = index + 1;
            scoreByKey.set(
                key,
                (scoreByKey.get(key) ?? 0) + weight / (constant + rank),
            );
        }
    }

    return firstSeen
        .map((key, order) => ({
            item: itemByKey.get(key) as Item,
            score: scoreByKey.get(key) as number,
            order,
        }))
        .sort((left, right) => {
            if (left.score !== right.score) return right.score - left.score;

            return left.order - right.order;
        })
        .map(({ item, score }) => ({ item, score }));
}
