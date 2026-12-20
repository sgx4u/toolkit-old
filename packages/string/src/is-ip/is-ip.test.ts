import { describe, expect, it } from "vitest";
import { isIp } from "./is-ip.js";

describe("isIp", () => {
    it("accepts either version", () => {
        expect(isIp("127.0.0.1")).toBe(true);
        expect(isIp("::1")).toBe(true);
        expect(isIp({ text: "::1", version: 4 })).toBe(false);
        expect(isIp({ text: "127.0.0.1", version: 4 })).toBe(true);
        expect(isIp({ text: "::1", version: 6 })).toBe(true);
        expect(isIp({ text: "127.0.0.1", version: "any" })).toBe(true);
        expect(isIp({ text: "::1", version: "any" })).toBe(true);
        expect(isIp({ text: "127.0.0.1", version: 6 })).toBe(false);
    });

    it.each([
        { value: "127.0.0.1", expected: true },
        { value: "0.0.0.0", expected: true },
        { value: "01.2.3.4", expected: false },
        { value: "256.0.0.1", expected: false },
        { value: "1.2.3", expected: false },
        { value: "::1", expected: false },
    ])("returns $expected for IPv4 $value", ({ value, expected }) => {
        expect(isIp({ text: value, version: 4 })).toBe(expected);
    });

    it.each([
        { value: "::1", expected: true },
        { value: "2001:db8::1", expected: true },
        { value: "1::8", expected: true },
        { value: "1:2:3:4:5:6:7:8", expected: true },
        { value: "::ffff:1.2.3.4", expected: true },
        { value: "", expected: false },
        { value: "gggg::", expected: false },
        { value: "fe80::1%eth0", expected: false },
        { value: "1::2::3", expected: false },
        { value: "1.2.3.4::", expected: false },
        { value: "::1.2.3", expected: false },
        { value: "1:2:3:4:5:6:7", expected: false },
        { value: "1:2:3:4:5:6:7::8", expected: false },
        { value: "127.0.0.1", expected: false },
    ])("returns $expected for IPv6 $value", ({ value, expected }) => {
        expect(isIp({ text: value, version: 6 })).toBe(expected);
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
        expect(isIp(input)).toBe(expected);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "::1", version: 6 as const });
        expect(isIp(input)).toBe(true);
        expect(input).toEqual({ text: "::1", version: 6 });
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isIp("1".repeat(100_000))).toBe(false);
        expect(isIp(":".repeat(100_000))).toBe(false);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
