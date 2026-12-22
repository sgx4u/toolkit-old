import { describe, expect, it } from "vitest";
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
