import { describe, expect, it } from "vitest";
import { parsePercent } from "./parse-percent.js";

describe("parsePercent", () => {
    it.each([
        ["25%", 0.25],
        ["25 %", 0.25],
        ["25", 0.25],
        ["-0.5%", -0.005],
        ["%25", 0.25],
        ["-%25", -0.25],
        ["1,250%", 12.5],
    ])("reads %j", (text, ratio) => {
        expect(parsePercent(text)).toBe(ratio);
    });

    it.each([
        ["de", "12,5 %", 0.125],
        ["ar-EG", "\u0662\u0665\u066A\u061C", 0.25],
        ["tr", "-%25", -0.25],
        ["en_US", "5%", 0.05],
    ])("reads the %s form", (locale, text, ratio) => {
        expect(parsePercent({ text, locale })).toBe(ratio);
    });

    it.each(["", "%", "abc", "2%5", "25%%", "12,5%"])("refuses %j", (text) => {
        expect(parsePercent(text)).toBeUndefined();
    });
});
