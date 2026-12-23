import { describe, expect, it } from "vitest";
import { canonicalizeJson } from "./canonicalize-json.js";

describe("canonicalizeJson", () => {
    it.each([
        [{ b: [2, 1], a: 1.0 }, '{"a":1,"b":[2,1]}'],
        [{ "€": 1, "1": 2, a: undefined }, '{"1":2,"€":1}'],
        [[1e21, -0, "é"], '[1e+21,0,"é"]'],
        [null, "null"],
        [Number.NaN, undefined],
        [{ a: Number.POSITIVE_INFINITY }, undefined],
        [1n, undefined],
        [undefined, undefined],
        ["👍", '"👍"'],
        [{ a: "👍".slice(0, 1) }, undefined],
        [{ ["👍".slice(1)]: 1 }, undefined],
    ])("writes %#", (value, expected) => {
        expect(canonicalizeJson(value)).toBe(expected);
    });
});
