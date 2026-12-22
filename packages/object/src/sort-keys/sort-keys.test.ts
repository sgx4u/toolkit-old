import { describe, expect, it } from "vitest";
import { sortKeys } from "./sort-keys.js";

describe("sortKeys", () => {
    it("sorts the top level", () => {
        const sorted = sortKeys({
            object: Object.freeze({ b: { d: 1, c: 2 }, a: 1 }),
        });

        expect(Object.keys(sorted)).toEqual(["a", "b"]);
        expect(Object.keys(sorted.b)).toEqual(["d", "c"]);
    });

    it("sorts nested objects when deep", () => {
        const sorted = sortKeys({
            object: { list: [{ d: 1, c: 2 }] },
            deep: true,
        });

        expect(Object.keys(sorted.list[0]!)).toEqual(["c", "d"]);
    });
});
