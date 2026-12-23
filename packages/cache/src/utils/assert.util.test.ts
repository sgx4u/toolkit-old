import { describe, expect, it } from "vitest";
import {
    assertCount,
    assertNotNegative,
    assertNumber,
    assertPositive,
} from "./assert.util.js";

const checked = { functionName: "run", name: "limit" };

describe("assert", () => {
    it("accepts what each check allows", () => {
        expect(() => {
            assertCount({ ...checked, value: 1 });
            assertCount({ ...checked, value: Number.POSITIVE_INFINITY });
            assertPositive({ ...checked, value: 0.5 });
            assertNotNegative({ ...checked, value: 0 });
            assertNumber({ ...checked, value: -1 });
        }).not.toThrow();
    });

    it("names the function, the argument and the value", () => {
        expect(() => assertCount({ ...checked, value: 1.5 })).toThrow(
            "run: limit must be a positive integer or Infinity, received 1.5",
        );
        expect(() => assertPositive({ ...checked, value: 0 })).toThrow(
            "run: limit must be above 0, received 0",
        );
        expect(() => assertNotNegative({ ...checked, value: -1 })).toThrow(
            "run: limit must be 0 or more, received -1",
        );
        expect(() => assertNumber({ ...checked, value: Number.NaN })).toThrow(
            "run: limit must be a number, received NaN",
        );
    });
});
