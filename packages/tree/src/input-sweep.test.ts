import { describe, expect, it } from "vitest";
import * as treePackage from "./index.js";

/**
 * The limit sweep: every export is called with one ordinary argument and with
 * the awkward values its types allow. A call may return, or throw the
 * package's own `RangeError` (`<functionName>: ...`). Anything else fails: an
 * engine error, a changed input, or a call that does not finish in time.
 *
 * A new export needs one entry in `ordinaryArguments`; the first test fails
 * until it has one.
 */

/** One ordinary argument for each export, keyed by its name. */
const ordinaryArguments: Record<string, unknown> = {
    aggregateTree: {
        array: [{ id: 1, children: [{ id: 2 }] }],
        aggregator: ({ node }: { node: { id: number } }) => node.id,
    },
    buildTreeFromPaths: { paths: ["a/b", "a/c"], separator: "/" },
    insertTreeNode: {
        array: [{ id: 1, children: [{ id: 2 }] }],
        node: { id: 3 },
        parent: (node: { id: number }) => node.id === 1,
        index: 0,
    },
    listTreeRows: { array: [{ id: 1, children: [{ id: 2 }] }] },
    moveTreeNode: {
        array: [{ id: 1, children: [{ id: 2 }] }],
        source: (node: { id: number }) => node.id === 2,
        parent: null,
        index: 0,
    },
    removeTreeNodes: {
        array: [{ id: 1, children: [{ id: 2 }] }],
        predicate: (node: { id: number }) => node.id === 2,
    },
    sortTree: {
        array: [{ id: 1, children: [{ id: 2 }] }],
        comparator: (first: { id: number }, second: { id: number }) =>
            first.id - second.id,
    },
    buildTree: {
        array: [
            { id: 1, parentId: null },
            { id: 2, parentId: 1 },
        ],
    },
    filterTree: {
        array: [{ id: 1, children: [{ id: 2 }] }],
        predicate: (node: { id: number }) => node.id === 2,
    },
    findTreePath: {
        array: [{ id: 1, children: [{ id: 2 }] }],
        predicate: (node: { id: number }) => node.id === 2,
    },
    flattenTree: { array: [{ id: 1, children: [{ id: 2 }] }] },
    mapTree: {
        array: [{ id: 1, children: [{ id: 2 }] }],
        mapper: (node: { id: number }) => ({ id: node.id }),
    },
};

/**
 * Counts, sizes and indexes a caller passes by mistake: zero, a negative, a
 * fraction below and above the length of the sample arrays, and one past the
 * size limit.
 */
const awkwardNumbers = [0, -1, 1.5, 10.5, 1_000_001];

const functionNames = Object.entries(treePackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("limit sweep", () => {
    it("has an ordinary argument for every export", () => {
        expect(Object.keys(ordinaryArguments).sort()).toEqual(functionNames);
    });

    it.each(functionNames)(
        "%s returns or throws its own RangeError",
        async (name) => {
            const call = (
                treePackage as unknown as Record<
                    string,
                    (argument: unknown) => unknown
                >
            )[name]!;

            for (const argument of listArguments(ordinaryArguments[name])) {
                let thrown: unknown;
                try {
                    await call(argument);
                } catch (error) {
                    thrown = error;
                }

                if (thrown === undefined) continue;
                expect(thrown, describeCall(name, argument)).toBeInstanceOf(
                    RangeError,
                );
                expect(
                    (thrown as RangeError).message,
                    describeCall(name, argument),
                ).toMatch(new RegExp(`^${name}: `));
            }
        },
    );
});

/**
 * Lists the ordinary argument and its awkward forms: each array emptied, each
 * list of arrays with empty arrays, and each number replaced by every awkward
 * number. Every value is frozen, so a function that changes its input throws
 * a `TypeError` and fails the sweep.
 */
function listArguments(ordinary: unknown): unknown[] {
    const variants: unknown[] = [ordinary, ...listAwkwardValues(ordinary)];
    if (isPlainObject(ordinary)) {
        for (const [field, value] of Object.entries(ordinary)) {
            for (const awkward of listAwkwardValues(value)) {
                variants.push({ ...ordinary, [field]: awkward });
            }
        }
    }

    return variants.map(freezeDeep);
}

/** The awkward forms of one value: none for a value that is not an array or a number. */
function listAwkwardValues(value: unknown): unknown[] {
    if (typeof value === "number") return awkwardNumbers;
    if (!Array.isArray(value)) return [];

    return value.length > 0 && value.every(Array.isArray)
        ? [[], value.map(() => [])]
        : [[]];
}

/** Freezes arrays and plain objects all the way down, and leaves functions and class instances alone. */
function freezeDeep<Value>(value: Value): Value {
    if (Array.isArray(value) || isPlainObject(value)) {
        for (const inner of Object.values(value)) freezeDeep(inner);
        Object.freeze(value);
    }

    return value;
}

/** Whether a value is an object literal, not an array, a function or a class instance. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        Object.getPrototypeOf(value) === Object.prototype
    );
}

/** Names the call in a failure message, so the failing input is readable. */
function describeCall(name: string, argument: unknown): string {
    return `${name}(${JSON.stringify(argument, (_key, value: unknown) =>
        typeof value === "function" ? "<function>" : value,
    )})`;
}
