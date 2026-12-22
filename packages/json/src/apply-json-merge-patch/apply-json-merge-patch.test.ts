import { describe, expect, it } from "vitest";
import { applyJsonMergePatch } from "./apply-json-merge-patch.js";

describe("applyJsonMergePatch", () => {
    it.each([
        [
            { a: 1, b: 2 },
            { a: null, c: 3 },
            { b: 2, c: 3 },
        ],
        [{ a: { b: 1, c: 2 } }, { a: { b: null } }, { a: { c: 2 } }],
        [{ a: [1] }, { a: [2] }, { a: [2] }],
        ["x", { a: { b: null } }, { a: {} }],
        [{ a: 1 }, [1], [1]],
        [{ a: 1 }, null, null],
    ])("merges %j with %j", (document, patch, expected) => {
        expect(applyJsonMergePatch({ document, patch })).toEqual(expected);
    });

    it("ignores __proto__ and leaves the input alone", () => {
        const document = Object.freeze({ a: 1 });
        const patch = JSON.parse('{"__proto__": {"p": 1}, "b": 2}') as object;
        const result = applyJsonMergePatch({ document, patch });

        expect(result).toEqual({ a: 1, b: 2 });
        expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
    });
});
