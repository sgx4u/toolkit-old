import { describe, expect, it } from "vitest";
import { safeJson, safeNumber, safeString } from "./text-value.util.js";

describe("text value", () => {
    it("converts values without throwing", () => {
        expect(safeString(1)).toBe("1");
        expect(safeString(Symbol("x"))).toBe("Symbol(x)");
        expect(
            safeString({
                toString() {
                    throw new Error("no");
                },
            }),
        ).toBe("undefined");
        expect(safeJson({ a: 1 })).toBe('{"a":1}');
        expect(safeJson(undefined)).toBe("undefined");
        expect(safeJson(1n)).toBe("undefined");
        expect(safeNumber("1.5")).toBe(1.5);
        expect(safeNumber(Symbol("x"))).toBeNaN();
    });
});
