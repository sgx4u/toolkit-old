import { describe, expect, it } from "vitest";
import { applyJsonPatch } from "./apply-json-patch.js";

describe("applyJsonPatch", () => {
    const document = Object.freeze({
        a: 1,
        list: Object.freeze([1, 2, 3]),
    });

    it.each([
        [
            { op: "add", path: "/b", value: 2 },
            { a: 1, b: 2, list: [1, 2, 3] },
        ],
        [
            { op: "add", path: "/list/1", value: 9 },
            { a: 1, list: [1, 9, 2, 3] },
        ],
        [
            { op: "add", path: "/list/-", value: 9 },
            { a: 1, list: [1, 2, 3, 9] },
        ],
        [{ op: "add", path: "", value: 5 }, 5],
        [
            { op: "replace", path: "/list/0", value: 9 },
            { a: 1, list: [9, 2, 3] },
        ],
        [
            { op: "remove", path: "/list/1" },
            { a: 1, list: [1, 3] },
        ],
        [
            { op: "move", from: "/a", path: "/c" },
            { c: 1, list: [1, 2, 3] },
        ],
        [
            { op: "move", from: "/a", path: "/a" },
            { a: 1, list: [1, 2, 3] },
        ],
        [
            { op: "copy", from: "/a", path: "/list/0" },
            { a: 1, list: [1, 1, 2, 3] },
        ],
        [{ op: "test", path: "/list", value: [1, 2, 3] }, document],
    ] as const)("applies %j", (operation, expected) => {
        expect(applyJsonPatch({ document, patch: [operation] })).toEqual(
            expected,
        );
    });

    it.each([
        { op: "remove", path: "/x" },
        { op: "remove", path: "" },
        { op: "replace", path: "/x", value: 1 },
        { op: "add", path: "/x/y", value: 1 },
        { op: "add", path: "/list/4", value: 1 },
        { op: "add", path: "/list/x", value: 1 },
        { op: "add", path: "/a/b", value: 1 },
        { op: "add", path: "/__proto__", value: { p: 1 } },
        { op: "add", path: "/__proto__/p", value: 1 },
        { op: "test", path: "/a", value: 2 },
        { op: "copy", from: "/x", path: "/y" },
        { op: "move", from: "/list", path: "/list/0" },
        { op: "move", from: "bad", path: "/y" },
        { op: "add", path: "bad", value: 1 },
        { op: "nope", path: "/a" } as never,
    ] as const)("gives undefined for %j", (operation) => {
        expect(
            applyJsonPatch({ document, patch: [operation] }),
        ).toBeUndefined();
        expect(({} as { p?: number }).p).toBeUndefined();
    });

    it("applies none of the patch when one operation fails", () => {
        const input = { a: 1 };
        expect(
            applyJsonPatch({
                document: input,
                patch: [
                    { op: "replace", path: "/a", value: 2 },
                    { op: "remove", path: "/b" },
                ],
            }),
        ).toBeUndefined();
        expect(input).toEqual({ a: 1 });
    });
});
