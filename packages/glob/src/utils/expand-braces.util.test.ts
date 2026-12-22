import { describe, expect, it } from "vitest";
import { expandBraces } from "./expand-braces.util.js";

describe("expandBraces", () => {
    it("expands choices and number ranges, outer group first", () => {
        expect(expandBraces("a{b,c{1..2}}")).toEqual(["ab", "ac1", "ac2"]);
        expect(expandBraces("{08..10}")).toEqual(["08", "09", "10"]);
        expect(expandBraces("[{a,b}]\\{c,d}{e}")).toEqual([
            "[{a,b}]\\{c,d}{e}",
        ]);
    });

    it("gives undefined past the limits", () => {
        expect(expandBraces("{1..256}")).toHaveLength(256);
        expect(expandBraces("{1..257}")).toBeUndefined();
        expect(expandBraces("{a,b}".repeat(9))).toBeUndefined();
    });
});
