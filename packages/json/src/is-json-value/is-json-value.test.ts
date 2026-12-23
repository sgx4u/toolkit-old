import { describe, expect, it } from "vitest";
import { isJsonValue } from "./is-json-value.js";

describe("isJsonValue", () => {
    const shared = { a: 1 };
    const cycle: Record<string, unknown> = {};
    cycle["a"] = cycle;
    cycle["b"] = cycle;

    it.each([
        [{ a: [1, null, "x", true] }, true],
        [[shared, shared], true],
        [Object.freeze(Object.create(null) as object), true],
        [{ a: undefined }, false],
        [Number.NaN, false],
        [new Date(), false],
        [() => 1, false],
        [cycle, false],
    ])("checks %#", (value, expected) => {
        expect(isJsonValue(value)).toBe(expected);
    });
});

it("refuses an array with a hole or an extra property", () => {
    expect(isJsonValue(new Array(2))).toBe(false);
    expect(isJsonValue(Object.assign([1], { a: 1 }))).toBe(false);
    expect(isJsonValue(Object.assign(new Array(1), { a: 1 }))).toBe(false);
});
