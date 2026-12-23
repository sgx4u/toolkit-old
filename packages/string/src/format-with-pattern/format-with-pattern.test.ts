import { describe, expect, it } from "vitest";
import { formatWithPattern } from "./format-with-pattern.js";

describe("formatWithPattern", () => {
    it.each([
        ["123456789", "###-##-####", "123-45-6789"],
        ["1234", "###-##-####", "123-4"],
        ["123", "###-##-####", "123"],
        ["123-", "###-##-####", "123"],
        ["12 34 56 78 90", "##-##-##", "12-34-56"],
        ["5551234567", "+1 (###) ###-####", "+1 (555) 123-4567"],
        ["15551234567", "+1 (###) ###-####", "+1 (555) 123-4567"],
        ["+1 (55", "+1 (###) ###-####", "+1 (55"],
        ["12", "(##)", "(12)"],
        ["ab12cd", "AA-##", "ab-12"],
        ["a1b2", "**-**", "a1-b2"],
        ["e\u0301x", "A.A", "e\u0301.x"],
        ["12", "\\#\\A##", "#A12"],
        ["1", "#\\", "1\\"],
        ["", "##", ""],
        ["ab", "##", ""],
        ["12", "", ""],
        ["12", "--", ""],
    ])("formats %j as %j", (text, pattern, expected) => {
        expect(formatWithPattern({ text, pattern })).toBe(expected);
        expect(formatWithPattern({ text: expected, pattern })).toBe(expected);
    });
});
