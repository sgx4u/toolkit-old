import type { GetTopItemsArgumentsType } from "./get-top-items.type.js";
import { assertPositiveInteger } from "../utils/number.util.js";
import {
    compareSortKeyValues,
    prepareSortKeys,
    readSortKeyValues,
} from "../utils/sort.util.js";

/**
 * Returns the `count` highest items by one or more keys, best first.
 *
 * The result equals `sortBy` with the same arguments, cut to `count` items,
 * except that `direction` is `"descending"` unless you pass it. Items whose
 * keys all tie keep their input order. The call does not sort the whole array. Each key function
 * is called once per item. An empty array gives `[]`. A `count` at or above
 * the length returns every item in that order. The result is a new array and
 * the input is not mutated. `numeric` and `sensitivity` take precedence over
 * `-u-kn` and `-u-ks` extensions in `locale`.
 *
 * @throws {@link RangeError} When `count` is not a positive integer.
 * @throws {@link RangeError} When at least one key is given and `locale` is not a valid BCP 47 language tag, even for an empty array.
 * @example
 * getTopItems({ array: [4, 1, 3, 2], keys: [(n) => n], count: 2 }) // [4, 3]
 * getTopItems({ array: [{ n: 2 }, { n: 1 }, { n: 3 }], keys: ["n"], count: 2, direction: "ascending" }) // [{ n: 1 }, { n: 2 }]
 * @see {@link sortBy} Sorts a copy of the whole array by the same keys and options.
 * @see {@link getRanks} Returns the rank of each item with the same compare options.
 * @see {@link getMin} Returns only the first smallest item.
 * @see {@link getMax} Returns only the first largest item.
 */
export function getTopItems<Item>({
    array,
    keys,
    count,
    direction = "descending",
    ...options
}: GetTopItemsArgumentsType<Item>): Item[] {
    assertPositiveInteger({
        functionName: "getTopItems",
        name: "count",
        value: count,
    });

    const prepared = prepareSortKeys(keys, { ...options, direction });
    if (array.length === 0) return [];

    const values = array.map((item, index) =>
        readSortKeyValues(prepared, item, index, array),
    );
    const limit = Math.min(count, array.length);
    if (limit === array.length) {
        return array
            .map((_item, index) => index)
            .sort((left, right) =>
                compareIndexes(prepared, values, left, right),
            )
            .map((index) => array[index] as Item);
    }

    const heap: number[] = [];
    for (let index = 0; index < array.length; index += 1) {
        if (heap.length < limit) {
            pushWorstHeap(heap, index, prepared, values);
            continue;
        }

        if (compareIndexes(prepared, values, index, heap[0] as number) < 0) {
            heap[0] = index;
            sinkWorstHeap(heap, 0, prepared, values);
        }
    }

    return heap
        .sort((left, right) => compareIndexes(prepared, values, left, right))
        .map((index) => array[index] as Item);
}

/** Orders two indexes as `sortBy` would, with input order breaking a tie. */
function compareIndexes<Item>(
    prepared: Parameters<typeof compareSortKeyValues<Item>>[0],
    values: readonly unknown[][],
    left: number,
    right: number,
): number {
    const comparison = compareSortKeyValues(
        prepared,
        values[left] as unknown[],
        values[right] as unknown[],
    );
    if (comparison !== 0) return comparison;

    return left - right;
}

/**
 * Pushes an index onto a max-heap whose root is the worst of the kept items,
 * so a later item can replace it.
 */
function pushWorstHeap<Item>(
    heap: number[],
    index: number,
    prepared: Parameters<typeof compareSortKeyValues<Item>>[0],
    values: readonly unknown[][],
): void {
    heap.push(index);
    let position = heap.length - 1;
    while (position > 0) {
        const parent = (position - 1) >> 1;
        if (
            compareIndexes(
                prepared,
                values,
                heap[parent] as number,
                heap[position] as number,
            ) >= 0
        ) {
            break;
        }

        const swap = heap[parent] as number;
        heap[parent] = heap[position] as number;
        heap[position] = swap;
        position = parent;
    }
}

/** Restores the worst-item heap after the root is replaced. */
function sinkWorstHeap<Item>(
    heap: number[],
    start: number,
    prepared: Parameters<typeof compareSortKeyValues<Item>>[0],
    values: readonly unknown[][],
): void {
    let index = start;
    for (;;) {
        const left = index * 2 + 1;
        const right = left + 1;
        let worst = index;
        if (
            left < heap.length &&
            compareIndexes(
                prepared,
                values,
                heap[left] as number,
                heap[worst] as number,
            ) > 0
        ) {
            worst = left;
        }
        if (
            right < heap.length &&
            compareIndexes(
                prepared,
                values,
                heap[right] as number,
                heap[worst] as number,
            ) > 0
        ) {
            worst = right;
        }
        if (worst === index) return;

        const swap = heap[index] as number;
        heap[index] = heap[worst] as number;
        heap[worst] = swap;
        index = worst;
    }
}
