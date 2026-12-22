import { describe, expect, it } from "vitest";
import { removeEmptyValues } from "./remove-empty-values.js";

describe("removeEmptyValues", () => {
    it("cleans nested values when deep", () => {
        const object = Object.freeze({
            a: "",
            b: 0,
            c: { d: null },
            list: [1, undefined, []],
        });

        expect(removeEmptyValues({ object, deep: true })).toEqual({
            b: 0,
            list: [1],
        });
    });

    it("cleans only the top level by default", () => {
        expect(
            removeEmptyValues({ object: { a: [], b: false, c: { d: null } } }),
        ).toEqual({ b: false, c: { d: null } });
    });
});
