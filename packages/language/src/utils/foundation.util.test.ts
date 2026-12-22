import { describe, expect, it } from "vitest";
import { readTextArguments } from "./arguments.util.js";
import { toCount } from "./count.util.js";
import { readLocale } from "./locale.util.js";

describe("readTextArguments", () => {
    it("reads the bare form and the object form", () => {
        expect(readTextArguments("a")).toEqual({ text: "a" });
        expect(readTextArguments({ text: "a", limit: 1 })).toEqual({
            text: "a",
            limit: 1,
        });
    });
});

describe("toCount", () => {
    it("clamps a count", () => {
        expect(toCount(2.9)).toBe(2);
        expect(toCount(-1)).toBe(0);
        expect(toCount(Number.NaN)).toBe(0);
        expect(toCount(Number.POSITIVE_INFINITY, 5)).toBe(5);
    });
});

describe("readLocale", () => {
    it("reads a tag and refuses a malformed one", () => {
        expect(readLocale("tr")).toEqual(["tr"]);
        expect(readLocale("en_US")).toBeUndefined();
        expect(readLocale([])).toBeUndefined();
        expect(readLocale(undefined)).toBeUndefined();
    });
});
