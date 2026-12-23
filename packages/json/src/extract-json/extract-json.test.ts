import { describe, expect, it } from "vitest";
import { extractJson } from "./extract-json.js";

describe("extractJson", () => {
    it.each([
        ['Sure: {"a": 1} Done.', '{"a": 1}'],
        ["```json\n[1, 2", "[1, 2"],
        ["No data", undefined],
        ['Source [1]: {"a":1}', '{"a":1}'],
        ["Pick [2]", "[2]"],
        ['press "[" then {"a":1}', '{"a":1}'],
        ["", undefined],
        ['Ignore {"skip": 1}\n```json\n{"use": 1}\n```', '{"use": 1}'],
        ['```\n{"a": 1}\n```', '{"a": 1}'],
        ['```json {"a": 1} ```', '{"a": 1}'],
        ["```ts\ncall()\n```\nthen [1]", "[1]"],
        ['see [todo] then {"a":1}', '{"a":1}'],
        ["Use {braces} then [2]", "[2]"],
        ["see [note: x] ok", undefined],
        ["{a: 'it', b: True,}", "{a: 'it', b: True,}"],
        ['{"code": "```js\\nx\\n```"}', '{"code": "```js\\nx\\n```"}'],
        ['x {"a": "cut', '{"a": "cut'],
        ['{"c":"```\\nitems[0]\\n```"}', '{"c":"```\\nitems[0]\\n```"}'],
        ['{"c":"```json"}', '{"c":"```json"}'],
        ['{x} then ```json\n{"a":1}\n```', '{"a":1}'],
        ["- ```\n[2, 3]\n  ```", "[2, 3]"],
        ['Set tags[] to {"a":1}', '{"a":1}'],
        ['- [ ] task\n{"a":1}', '{"a":1}'],
        ['Read data["name"] of {"a":1}', '{"a":1}'],
        ['m[0]["x"] then [1, 2]', "[1, 2]"],
        ['Music from the [’90s] is back. {"a": 1}', '{"a": 1}'],
        ['The set {\'a, b} is small. {"a": 1}', '{"a": 1}'],
        ['Note: ["a" is required]. {"a": 1}', '{"a": 1}'],
        ["see ['a, b] here", "['a, b] here"],
        ["{'name': 'Ad {x}", "{'name': 'Ad {x}"],
        ['{"a": {"b": 1}, oops}', undefined],
        ['As noted [1, 2], the data: {"a": 1}', '{"a": 1}'],
        ["See [3, 4, 5]: [[1]]", "[[1]]"],
        ["Pick [1, 2]", "[1, 2]"],
        ["[1] then [1, 2]", "[1, 2]"],
        ['{"a": 12\n', '{"a": 12\n'],
        ['only data["name"] here', '["name"]'],
        ["Source [1] gives []", "[]"],
        [`[1] ${"[".repeat(600)}${"]".repeat(600)}`, "[1]"],
    ])("reads %j", (text, expected) => {
        expect(extractJson(text)).toBe(expected);
    });
});
