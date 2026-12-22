import type {
    JoinByKeyArgumentsType,
    JoinByKeyPairType,
    JoinKindType,
} from "./join-by-key.type.js";
import { resolveIteratee } from "../utils/iteratee.util.js";
import {
    assertResultCount,
    maximumResultCount,
} from "../utils/result-limit.util.js";

/**
 * Joins two arrays on a key, as a SQL join does.
 *
 * Keys compare with SameValueZero. Many-to-many keys give every pair. Pairs
 * follow left order, and for one left item the matching right items keep right
 * order. Unmatched right items of a `"right"` or `"full"` join come after
 * those pairs, in right order. `"inner"` is the default. An empty side gives
 * `[]` for `"inner"`, the unmatched items of the kept side for the other
 * kinds. Each pair is a new object and the inputs are not mutated.
 *
 * @returns Pairs `{ left, right }`. `right` is `undefined` only for an
 * unmatched left item of a `"left"` or `"full"` join, and `left` is
 * `undefined` only for an unmatched right item of a `"right"` or `"full"`
 * join.
 * @throws {@link RangeError} When the result would hold more than 1,000,000 pairs. It throws before building any.
 * @example
 * joinByKey({
 *     left: [{ id: 1, name: "Ann" }, { id: 2, name: "Bo" }],
 *     right: [{ id: 1, team: "a" }],
 *     by: "id",
 * })
 * // [{ left: { id: 1, name: "Ann" }, right: { id: 1, team: "a" } }]
 * @see {@link zip} Pairs items by index instead of by key.
 * @see {@link getCartesianProduct} Pairs every item of each array, with no key.
 * @see {@link diffArraysByKey} Reports added, removed and updated keys instead of pairs.
 * @see {@link orderByKeys} Returns one item per key, in the order of the keys.
 */
export function joinByKey<Left, Right, Kind extends JoinKindType = "inner">(
    joinByKeyArguments: JoinByKeyArgumentsType<Left, Right, Kind>,
): JoinByKeyPairType<Left, Right, Kind>[] {
    const {
        left,
        right,
        kind = "inner",
        by,
        leftBy,
        rightBy,
    } = joinByKeyArguments;
    const readLeft = resolveIteratee((leftBy ?? by) as IterateeTypeLike<Left>);
    const readRight = resolveIteratee(
        (rightBy ?? by) as IterateeTypeLike<Right>,
    );
    const rightIndexes = new Map<unknown, number[]>();
    for (let index = 0; index < right.length; index += 1) {
        const key = readRight(right[index] as Right, index, right);
        const group = rightIndexes.get(key);
        if (group === undefined) rightIndexes.set(key, [index]);
        else group.push(index);
    }

    const rightMatched = new Uint8Array(right.length);
    assertResultCount({
        functionName: "joinByKey",
        count: countPairs({
            left,
            right,
            kind,
            readLeft,
            rightIndexes,
            rightMatched,
        }),
    });

    const pairs: JoinByKeyPairType<Left, Right, Kind>[] = [];
    for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
        const leftItem = left[leftIndex] as Left;
        const matches =
            rightIndexes.get(readLeft(leftItem, leftIndex, left)) ?? [];
        if (matches.length === 0) {
            if (kind === "left" || kind === "full") {
                pairs.push({
                    left: leftItem,
                    right: undefined,
                } as JoinByKeyPairType<Left, Right, Kind>);
            }
            continue;
        }

        for (const rightIndex of matches) {
            pairs.push({
                left: leftItem,
                right: right[rightIndex] as Right,
            } as JoinByKeyPairType<Left, Right, Kind>);
        }
    }

    if (kind === "right" || kind === "full") {
        for (let rightIndex = 0; rightIndex < right.length; rightIndex += 1) {
            if (rightMatched[rightIndex] === 1) continue;

            pairs.push({
                left: undefined,
                right: right[rightIndex] as Right,
            } as JoinByKeyPairType<Left, Right, Kind>);
        }
    }

    return pairs;
}

type IterateeTypeLike<Item> =
    | PropertyKey
    | ((item: Item, index: number, array: readonly Item[]) => unknown);

/** Counts the pairs the join would build, and marks which items match. */
function countPairs<Left, Right>({
    left,
    right,
    kind,
    readLeft,
    rightIndexes,
    rightMatched,
}: {
    left: readonly Left[];
    right: readonly Right[];
    kind: JoinKindType;
    readLeft: (item: Left, index: number, array: readonly Left[]) => unknown;
    rightIndexes: Map<unknown, number[]>;
    rightMatched: Uint8Array;
}): number {
    let count = 0;
    for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
        const matches =
            rightIndexes.get(
                readLeft(left[leftIndex] as Left, leftIndex, left),
            ) ?? [];
        if (matches.length === 0) {
            if (kind === "left" || kind === "full") count += 1;
        } else {
            count += matches.length;
            for (const rightIndex of matches) rightMatched[rightIndex] = 1;
        }

        if (count > maximumResultCount) return count;
    }

    if (kind === "right" || kind === "full") {
        for (let rightIndex = 0; rightIndex < right.length; rightIndex += 1) {
            if (rightMatched[rightIndex] === 0) count += 1;
            if (count > maximumResultCount) return count;
        }
    }

    return count;
}
