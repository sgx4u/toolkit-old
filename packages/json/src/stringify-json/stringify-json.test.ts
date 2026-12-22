import { describe, expect, it } from "vitest";
import { stringifyJson } from "./stringify-json.js";

describe("stringifyJson", () => {
    it.each([
        [{ value: { b: 1, a: 2 }, sortKeys: true }, '{"a":2,"b":1}'],
        [{ value: [1], space: 2 }, "[\n  1\n]"],
        [{ value: 1n }, undefined],
        [{ value: undefined }, undefined],
        [{ value: () => 1 }, undefined],
    ])("writes %#", (input, expected) => {
        expect(stringifyJson(input)).toBe(expected);
    });

    it("sorts like JSON.stringify indents", () => {
        const value = { b: [{}, []], a: { "10": 1, "9": "x" } };
        const sorted = { a: { "10": 1, "9": "x" }, b: [{}, []] };
        for (const space of [0, 2, "\t", -1, Number.NaN, 99]) {
            const text = stringifyJson({ value, space, sortKeys: true });
            expect(text?.indexOf('"10"')).toBeLessThan(text!.indexOf('"9"'));
            expect(JSON.parse(text!)).toEqual(sorted);
        }

        expect(
            stringifyJson({ value: { a: [1] }, space: "\t", sortKeys: true }),
        ).toBe(JSON.stringify({ a: [1] }, null, "\t"));
    });

    it("returns undefined for a cycle and leaves frozen input alone", () => {
        const value: Record<string, unknown> = {};
        value["self"] = value;
        expect(stringifyJson({ value })).toBeUndefined();
        expect(
            stringifyJson({ value: Object.freeze({ a: 1 }), sortKeys: true }),
        ).toBe('{"a":1}');
    });
});
