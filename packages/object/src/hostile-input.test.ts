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
    diffObjects: (data) => ({ first: data, second: { ...data } }),
    findPath: (data) => ({ object: data, predicate: () => false }),
    findValue: (data) => ({ object: data, predicate: () => false }),
    flattenObject: (data) => data,
    freezeDeep: () => buildDeep(),
    hasCircularReference: (data) => data,
    isEqual: (data) => ({ first: data, second: { ...data } }),
    isMatch: (data) => ({ object: data, source: data }),
    maskValues: (data) => ({ object: data, keys: ["a"] }),
    mapValuesDeep: (data) => ({ object: data, mapper: () => 1 }),
    matchesCondition: (data) => ({ object: data, condition: data }),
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
