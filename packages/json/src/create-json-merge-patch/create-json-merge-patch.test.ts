import { describe, expect, it } from "vitest";
import { toJsonValue } from "../to-json-value/to-json-value.js";
import { createJsonMergePatch } from "./create-json-merge-patch.js";

describe("createJsonMergePatch", () => {
    it.each([
        [{ a: 1, b: 2 }, { b: 3 }, { a: null, b: 3 }],
        [{ a: { b: 1, c: 2 } }, { a: { b: 1, c: 3 } }, { a: { c: 3 } }],
        [{ a: 1 }, { a: 1 }, {}],
        [{ a: [1] }, { a: [1, 2], d: { e: 1 } }, { a: [1, 2], d: { e: 1 } }],
        [1, { a: 1 }, { a: 1 }],
        [{ a: 1 }, [1], [1]],
    ])("turns %j into %j", (before, after, expected) => {
        expect(createJsonMergePatch({ before, after })).toEqual(expected);
    });
});

it("sees a change late in a large value that toJsonValue copied whole", () => {
    const rows = Array.from({ length: 2500 }, (_, n) => ({
        n,
        a: 1,
        b: 2,
        c: 3,
    }));
    const changed = rows.map((row) =>
        row.n === 2400 ? { ...row, n: -1 } : row,
    );
    const [before, after] = [rows, changed].map((value) =>
        toJsonValue({ value, maximumItems: Number.POSITIVE_INFINITY }),
    );
    expect(createJsonMergePatch({ before, after })).toEqual(after);
});
