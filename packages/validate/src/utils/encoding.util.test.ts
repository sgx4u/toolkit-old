import { describe, expect, it } from "vitest";
import { isHexText, isHexTextOfLength } from "./encoding.util.js";

describe("hexadecimal text", () => {
    it("accepts digits in either case and rejects empty text", () => {
        expect(isHexText("deadBEEF")).toBe(true);
        expect(isHexText("0123456789")).toBe(true);
        expect(isHexText("")).toBe(false);
        expect(isHexText("xyz")).toBe(false);
        expect(isHexText("/")).toBe(false);
        expect(isHexText(":")).toBe(false);
        expect(isHexText("@")).toBe(false);
        expect(isHexText("G")).toBe(false);
        expect(isHexText("`")).toBe(false);
        expect(isHexText("g")).toBe(false);
    });

    it("checks an exact length", () => {
        expect(isHexTextOfLength("aa", 2)).toBe(true);
        expect(isHexTextOfLength("aaa", 2)).toBe(false);
        expect(isHexTextOfLength("zz", 2)).toBe(false);
    });
});
