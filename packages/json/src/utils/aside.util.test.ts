import { describe, expect, it } from "vitest";
import { readAside } from "./aside.util.js";
import { createReader, readText } from "./json-reader.util.js";

describe("readAside", () => {
    it.each([
        ["[1]", " ", "citation"],
        ["[ ]", " ", "other"],
        ['["name"]', "a", "other"],
        ['["name"]', "]", "other"],
        ['["name"]', " ", undefined],
        ["[1, 2]", ":", "numbers"],
        ["[1, 2, 3, 4, 5, 6]", " ", undefined],
        ["[1, -2]", " ", undefined],
        ["{}", "a", "other"],
        ['{"a":1}', " ", undefined],
        ["[1", " ", undefined],
    ])("reads %j after %j", (text, before, expected) => {
        const reader = createReader();
        readText(reader, text);
        expect(readAside(reader, before)).toBe(expected);
    });
});
