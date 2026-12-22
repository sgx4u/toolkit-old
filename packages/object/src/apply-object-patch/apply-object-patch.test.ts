import { describe, expect, it } from "vitest";
import { diffObjects } from "../diff-objects/diff-objects.js";
import { applyObjectPatch } from "./apply-object-patch.js";

describe("applyObjectPatch", () => {
    it.each([
        [
            { a: 1, b: { c: [1, 2, 3] } },
            { a: 2, b: { c: [1] }, d: {} },
        ],
        [{ list: [1] }, { list: [1, 2, { x: 3 }] }],
        [{ "a.b": 1, 7: 2 }, { "a.b": 2 }],
        [1, { a: 1 }],
    ])("turns %o into %o", (first, second) => {
        const patch = diffObjects({ first, second });

        expect(applyObjectPatch<unknown>({ object: first, patch })).toEqual(
            second,
        );
    });

    it("leaves the input alone", () => {
        const object = Object.freeze({ a: 1 });

        expect(applyObjectPatch({ object, patch: [] })).toBe(object);
        expect(
            applyObjectPatch({
                object,
                patch: [{ path: ["__proto__", "x"], kind: "added", after: 1 }],
            }),
        ).toBe(object);
    });
});
