import { describe, expect, it } from "vitest";
import * as objectPackage from "./index.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * size takes far longer than this, so the limit tells that apart from a
 * linear call on a slow machine that also measures coverage.
 */
const timeLimitMs = 2000;
const hostileLength = 100_000;

const hostileTexts = [
    "a".repeat(hostileLength),
    "a.".repeat(hostileLength / 2),
    "[".repeat(hostileLength),
    "a[4000000000]",
];

/** Data nested far past the depth limit. */
function buildDeep(): object {
    let value: object = {};
    for (let level = 0; level < 20_000; level += 1) value = { a: value };
    return value;
}

const deep = buildDeep();
const circular: Record<string, unknown> = { a: 1 };
circular["self"] = circular;

/** `count` users who all link to each other. */
function buildUsers(count: number): object {
    const users = Array.from({ length: count }, (_, index) => ({
        name: `user ${index}`,
        friends: [] as object[],
    }));
    for (const user of users) {
        user.friends = users.filter((friend) => friend !== user);
    }

    return users[0]!;
}

const linked = [buildUsers(10), buildUsers(200)];

/** Every export that takes a path, with `text` as the path. */
const pathArguments: Record<string, (text: string) => unknown> = {
    applyPathUpdates: (text) => ({ object: {}, updates: { [text]: 1 } }),
    getPath: (text) => ({ object: {}, path: text }),
    hasPath: (text) => ({ object: {}, path: text }),
    maskValues: (text) => ({ object: { a: 1 }, paths: [text] }),
    omitPaths: (text) => ({ object: {}, paths: [text] }),
    parseObjectPath: (text) => text,
    pickPaths: (text) => ({ object: {}, paths: [text] }),
    setPath: (text) => ({ object: {}, path: text, value: 1 }),
    unflattenObject: (text) => ({ [text]: 1 }),
    unsetPath: (text) => ({ object: {}, path: text }),
    updatePath: (text) => ({ object: {}, path: text, update: () => 1 }),
};

/** Every export that walks nested data, with `data` as that data. */
const dataArguments: Record<string, (data: object) => unknown> = {
    cloneDeep: (data) => data,
    convertKeys: (data) => ({
        object: data,
        convert: (key: string) => key,
        deep: true,
    }),
    defaultsDeep: (data) => ({ object: data, defaults: data }),
    diffObjects: (data) => ({
        first: data,
        second: objectPackage.cloneDeep(data),
    }),
    findPath: (data) => ({ object: data, predicate: () => false }),
    findValue: (data) => ({ object: data, predicate: () => false }),
    flattenObject: (data) => data,
    freezeDeep: (data) => objectPackage.cloneDeep(data),
    hasCircularReference: (data) => data,
    isEqual: (data) => ({ first: data, second: objectPackage.cloneDeep(data) }),
    isMatch: (data) => ({
        object: data,
        source: objectPackage.cloneDeep(data),
    }),
    maskValues: (data) => ({ object: data, keys: ["a"] }),
    mapValuesDeep: (data) => ({ object: data, mapper: () => 1 }),
    matchesCondition: (data) => ({
        object: data,
        condition: objectPackage.cloneDeep(data),
    }),
    mergeDeep: (data) => ({ objects: [data, data] }),
    omitBy: (data) => ({ object: data, predicate: () => false, deep: true }),
    removeEmptyValues: (data) => ({ object: data, deep: true }),
    sanitizeObject: (data) => data,
    sortKeys: (data) => ({ object: data, deep: true }),
    walkObject: (data) => ({ object: data, visit: () => undefined }),
};

describe("hostile input", () => {
    it.each(Object.keys(pathArguments))(
        "%s finishes a 100,000 character path",
        (name) => {
            for (const text of hostileTexts) {
                expectQuickCall(name, pathArguments[name]!(text));
            }
        },
    );

    it.each(Object.keys(dataArguments))(
        "%s finishes deep and circular data",
        (name) => {
            expectQuickCall(name, dataArguments[name]!(deep));
            expectQuickCall(name, dataArguments[name]!(circular));
        },
    );

    it.each(Object.keys(dataArguments))(
        "%s finishes objects that all link to each other",
        (name) => {
            for (const users of linked) {
                expectQuickCall(name, dataArguments[name]!(users));
            }
        },
    );
});

const size = 20_000;
const keys = Array.from({ length: size }, (_, index) => `k${index}`);
const full = Object.fromEntries(keys.map((key) => [key, 1]));
const changed = Object.fromEntries(keys.map((key) => [key, 2]));
const list = Array.from({ length: size * 10 }, (_, index) => index);
const patch = objectPackage.diffObjects({
    first: { nested: full },
    second: { nested: changed },
});

/** One call of each export that applies several changes, with very many of them. */
const manyChanges: Record<string, unknown> = {
    applyObjectPatch: { object: { nested: full }, patch },
    applyPathUpdates: {
        object: { nested: full },
        updates: Object.fromEntries(keys.map((key) => [`nested.${key}`, 2])),
    },
    diffObjects: { first: list, second: [] },
    mergeDeep: {
        objects: keys.map((key) => ({ nested: { [key]: [1] }, list: [1] })),
        arrays: "concat",
    },
    omitPaths: {
        object: { list, nested: full },
        paths: keys.flatMap((key, index) => [
            `nested.${key}`,
            `list[${index * 2}]`,
        ]),
    },
    pickPaths: { object: full, paths: keys },
    revertObjectPatch: { object: { nested: changed }, patch },
    unflattenObject: full,
};

describe("many changes", () => {
    it.each(Object.keys(manyChanges))("%s takes linear time", (name) => {
        expectQuickCall(name, manyChanges[name]);
    });

    it("does not copy a long array for writes it skips", () => {
        expectQuickCall("applyPathUpdates", {
            object: { list },
            updates: Object.fromEntries(
                keys.map((_, index) => [`list[${100_001 + index}]`, 1]),
            ),
        });
    });
});

/** Calls an export and checks that it returns in time. */
function expectQuickCall(name: string, argument: unknown): void {
    const call = (
        objectPackage as unknown as Record<
            string,
            (argument: unknown) => unknown
        >
    )[name]!;
    const started = performance.now();

    expect(() => call(argument)).not.toThrow();
    expect(performance.now() - started).toBeLessThan(timeLimitMs);
}
