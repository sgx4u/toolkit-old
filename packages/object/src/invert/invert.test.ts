import { describe, expect, it } from "vitest";
import { invert } from "./invert.js";

describe("invert", () => {
    it("swaps keys and values", () => {
        expect(invert(Object.freeze({ a: "x", b: "y" }))).toEqual({
            x: "a",
            y: "b",
        });
        expect(invert({ a: 1, b: 1 })).toEqual({ "1": "b" });
        expect(invert({})).toEqual({});
    });
});
