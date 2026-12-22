import { describe, expect, it } from "vitest";
import { repairJson } from "./repair-json.js";

describe("repairJson", () => {
    it.each([
        ["{name: 'Ada', tags: ['x',],}", '{"name":"Ada","tags":["x"]}'],
        ["[True, None", "[true,null]"],
        ["hello world", undefined],
        ["42 is the answer", undefined],
        ["", undefined],
        ['{"a":1} ', '{"a":1}'],
        ['"["', '"["'],
        ["True", "true"],
        ["'hello'", '"hello"'],
        ['"cut off', '"cut off"'],
        ["```json\ntrue\n```", "true"],
        ["{“a”: ‘b’}", '{"a":"b"}'],
        ['{/* c */ a: 1, // d\n b: "x\ny"}', '{"a":1,"b":"x\\ny"}'],
        ["[False, undefined, NaN, -Infinity]", "[false,null,null,null]"],
        ['{"a": 12', '{"a":12}'],
        ['{"a": 1.', "{}"],
        ['{"a": tr', "{}"],
        ['{"a": 1, "ke', '{"a":1}'],
        ['{"a":"x\\', '{"a":"x"}'],
        ['["\\u00e9\\n\\"\\q\\uzzzz"]', '["é\\n\\"q\\\\uzzzz"]'],
        ['{"a": [1, 2}', '{"a":[1,2]}'],
        ['{__proto__: {x: 1}, "b": 2}', '{"b":2}'],
        ["[1,,2]", undefined],
        ['{"a" 1}', undefined],
        ['{"a":}', undefined],
        ["[1 /x]", undefined],
        ["[-12.5e2]", "[-1250]"],
        ['{"a": 1 "b": 2\n c: 3}', '{"a":1,"b":2,"c":3}'],
        ['[[1 2] "x" "y"]', '[[1,2],"x","y"]'],
        ['{"a": "x"\n"b": "y"}', '{"a":"x","b":"y"}'],
        ['{"a": "say "hi" now", "b": 1}', '{"a":"say \\"hi\\" now","b":1}'],
        ['{"a": "say "hi""}', '{"a":"say \\"hi\\""}'],
        ["{a: 'it's fine'}", '{"a":"it\'s fine"}'],
        ['{"a": "", "b": "" }', '{"a":"","b":""}'],
        ['{"a": "x" // note\n}', '{"a":"x"}'],
        ['{"a": "x"', '{"a":"x"}'],
    ])("repairs %j", (text, expected) => {
        expect(repairJson(text)).toBe(expected);
    });

    it("stops at 500 levels", () => {
        expect(repairJson("[".repeat(500))).toBeDefined();
        expect(repairJson("[".repeat(20_000))).toBeUndefined();
    });

    it.each([
        ['{\\"a\\":1}', '{"a":1}'],
        ['Here: [\\"x\\", \\"y\\"]', '["x","y"]'],
        ['{"a": `b c`}', '{"a":"b c"}'],
        ['{"a": "b" + "c"}', '{"a":"bc"}'],
        ['{"a": "b" +\n "c" + \'d\', "e": 1}', '{"a":"bcd","e":1}'],
        ['["press "+" to add"]', '["press \\"+\\" to add"]'],
        ["[1, 2, ...]", "[1,2]"],
        ["[1, …, 9]", "[1,9]"],
        ['{"a": [1, ...], ...}', '{"a":[1]}'],
    ])("repairs %j", (text, expected) => {
        expect(repairJson(text)).toBe(expected);
    });

    it.each(["[...]", "{...}", '{"a": ...}', "[..., 1]", "[`a`]", "..."])(
        "does not guess at %j",
        (text) => {
            expect(repairJson(text)).toBeUndefined();
        },
    );

    it("still finds the value after brackets in prose", () => {
        expect(repairJson('See [...] and [`x`](y): {"a": 1}')).toBe('{"a":1}');
    });

    it.each([
        ['{"zip": 02134}', '{"zip":"02134"}'],
        ['{"phone": 0091234567}', '{"phone":"0091234567"}'],
        ["[007.5, -01, 00", '["007.5","-01","00"]'],
        ["[0, -0.5, 0e2, 10]", "[0,-0.5,0,10]"],
    ])("keeps the leading zeros of %j", (text, expected) => {
        expect(repairJson(text)).toBe(expected);
    });
});
