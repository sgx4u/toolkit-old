import { describe, expect, it } from "vitest";
import { assertWait, toTimerDelay } from "./wait.util.js";

describe("assertWait", () => {
    it.each([0, 1.5, Number.POSITIVE_INFINITY])("accepts %s", (value) => {
        expect(() =>
            assertWait({ functionName: "f", name: "wait", value }),
        ).not.toThrow();
    });

    it.each([-1, Number.NaN])("rejects %s", (value) => {
        expect(() =>
            assertWait({ functionName: "f", name: "wait", value }),
        ).toThrow(`f: wait must be a number of at least 0, received ${value}`);
    });
});

describe("toTimerDelay", () => {
    it("cuts only a delay a timer cannot take", () => {
        expect(toTimerDelay(200)).toBe(200);
        expect(toTimerDelay(Number.POSITIVE_INFINITY)).toBe(2_147_483_647);
    });
});
