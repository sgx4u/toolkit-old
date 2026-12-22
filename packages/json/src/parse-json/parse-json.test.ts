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
});
