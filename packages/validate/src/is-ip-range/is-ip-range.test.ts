import { describe, expect, it } from "vitest";
import { isIpRange } from "./is-ip-range.js";

describe("isIpRange", () => {
    it("accepts CIDR", () => {
        expect(isIpRange("127.0.0.1/24")).toBe(true);
        expect(isIpRange("::1/128")).toBe(true);
        expect(isIpRange("192.168.0.0/16")).toBe(true);
        expect(isIpRange("127.0.0.1/33")).toBe(false);
        expect(isIpRange("192.168.0.0/33")).toBe(false);
        expect(isIpRange("::1/129")).toBe(false);
        expect(isIpRange("1.2.3.4/0")).toBe(true);
        expect(isIpRange("1.2.3.4/32")).toBe(true);
    });

    it.each([
        { value: "1.2.3.4/abc", scenario: "a prefix that is not a number" },
        { value: "1.2.3.4/01", scenario: "a prefix with a leading zero" },
        { value: "nope/24", scenario: "an address that is not an IP" },
        { value: "1.2.3.4/", scenario: "an empty prefix" },
        { value: "/24", scenario: "a missing address" },
        { value: "1.2.3.4/24/1", scenario: "two slashes" },
        { value: "1.2.3.4/1234", scenario: "a prefix of four digits" },
    ])("returns false for $scenario", ({ value }) => {
        expect(isIpRange(value)).toBe(false);
    });

    it.each([
        { input: "", expected: false },
        { input: "👨‍👩‍👧", expected: false },
        { input: "e\u0301", expected: false },
        { input: "\r\n", expected: false },
        { input: "\uD800", expected: false },
        { input: "مرحبا", expected: false },
        { input: "你好", expected: false },
    ])("returns the exact result for $input", ({ input, expected }) => {
        expect(isIpRange(input)).toBe(expected);
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isIpRange(`${"1".repeat(100_000)}/24`)).toBe(false);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
