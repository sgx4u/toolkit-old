import { describe, expect, it } from "vitest";
import { parseJson } from "./parse-json.js";

describe("parseJson", () => {
    it.each([
        ['{"a": 1, "__proto__": {}}', { a: 1 }],
        ['{"\\u005f_proto__": 1}', {}],
        ["[null]", [null]],
        ["{a: 1}", undefined],
        ["", undefined],
    ])("parses %j", (text, expected) => {
        expect(parseJson(text)).toStrictEqual(expected);
    });

    it("skips a byte order mark at the start", () => {
        expect(parseJson('\ufeff{"a":1}')).toEqual({ a: 1 });
        expect(parseJson('\ufeff{"__proto__":1}')).toEqual({});
        expect(parseJson("\ufeff\ufeff1")).toBeUndefined();
    });
});
