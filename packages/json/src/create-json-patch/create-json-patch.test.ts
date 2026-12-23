import { describe, expect, it } from "vitest";
import { applyJsonPatch } from "../apply-json-patch/apply-json-patch.js";
import { toJsonValue } from "../to-json-value/to-json-value.js";
import { createJsonPatch } from "./create-json-patch.js";

describe("createJsonPatch", () => {
    it("lists replaced and removed keys", () => {
        expect(
            createJsonPatch({ before: { a: 1, b: 2 }, after: { a: 3 } }),
        ).toEqual([
            { op: "replace", path: "/a", value: 3 },
            { op: "remove", path: "/b" },
        ]);
        expect(createJsonPatch({ before: [1, 3], after: [1, 2, 3] })).toEqual([
            { op: "add", path: "/1", value: 2 },
        ]);
    });

    it.each([
        [{ a: 1 }, { a: 1 }],
        [
            [1, 2, 3, 4],
            [1, 4],
        ],
        [
            [1, 2],
            [3, 4, 5],
        ],
        [[{ a: [1] }], [{ a: [2], b: 1 }, 0]],
        [{ "a/b": { "~": 1 } }, { "a/b": { "~": 2 }, c: null }],
        [[], { a: 1 }],
        [1, "1"],
        [null, [null]],
    ])("turns %j into %j", (before, after) => {
        const patch = createJsonPatch({ before, after });
        expect(applyJsonPatch({ document: before, patch })).toEqual(after);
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
    expect(createJsonPatch({ before, after })).toEqual([
        { op: "replace", path: "/2400/n", value: -1 },
    ]);
});
