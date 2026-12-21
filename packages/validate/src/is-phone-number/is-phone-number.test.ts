import { describe, expect, it } from "vitest";
import { isPhoneNumber } from "./is-phone-number.js";

describe("isPhoneNumber", () => {
    it("accepts national and international numbers for a country", () => {
        expect(isPhoneNumber({ text: "2015550123", country: "US" })).toBe(true);
        expect(isPhoneNumber({ text: "12015550123", country: "US" })).toBe(
            true,
        );
        expect(isPhoneNumber({ text: "+1 201 555 0123", country: "us" })).toBe(
            true,
        );
        expect(isPhoneNumber("+1 201 555 0123")).toBe(true);
        expect(
            isPhoneNumber({ text: "011 44 7400 123456", country: "US" }),
        ).toBe(true);
        expect(isPhoneNumber({ text: "07400123456", country: "GB" })).toBe(
            true,
        );
        expect(isPhoneNumber({ text: "8123456789", country: "IN" })).toBe(true);
        expect(isPhoneNumber({ text: "08123456789", country: "IN" })).toBe(
            true,
        );
    });

    it("rejects a national number without a country and an unknown country", () => {
        expect(isPhoneNumber("2015550123")).toBe(false);
        expect(isPhoneNumber({ text: "2015550123", country: "ZZ" })).toBe(
            false,
        );
        expect(isPhoneNumber({ text: "123", country: "US" })).toBe(false);
        expect(isPhoneNumber({ text: "2015550123", country: "" })).toBe(false);
    });

    it("accepts a valid number of another region that shares the calling code", () => {
        expect(isPhoneNumber({ text: "4165550123", country: "US" })).toBe(true);
        expect(isPhoneNumber({ text: "2015550123", country: "CA" })).toBe(true);
        expect(isPhoneNumber({ text: "07624369230", country: "GB" })).toBe(
            true,
        );
    });

    it("accepts a valid international number even when country names another plan", () => {
        expect(isPhoneNumber({ text: "+447400123456", country: "US" })).toBe(
            true,
        );
    });

    it("covers prefix transforms, non-geographic numbers and rejected punctuation", () => {
        expect(isPhoneNumber({ text: "6472592", country: "BM" })).toBe(true);
        expect(isPhoneNumber({ text: "16472592", country: "BM" })).toBe(false);
        expect(isPhoneNumber("+883 330 1800 7401")).toBe(true);
        expect(isPhoneNumber({ text: "0088333018007401", country: "HR" })).toBe(
            true,
        );
        expect(isPhoneNumber({ text: "2015550123x", country: "US" })).toBe(
            false,
        );
        expect(isPhoneNumber({ text: "+", country: "US" })).toBe(false);
        expect(isPhoneNumber({ text: "02015550123", country: "US" })).toBe(
            false,
        );
        expect(isPhoneNumber({ text: "0112015550123", country: "US" })).toBe(
            true,
        );
        expect(isPhoneNumber("+0123")).toBe(false);
        expect(isPhoneNumber("+9991234567")).toBe(false);
        expect(isPhoneNumber({ text: "88005553535", country: "RU" })).toBe(
            true,
        );
        expect(isPhoneNumber({ text: "8001234567", country: "RU" })).toBe(true);
        expect(isPhoneNumber({ text: "3108510", country: "US" })).toBe(true);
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
        expect(isPhoneNumber(input)).toBe(expected);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "2015550123", country: "US" });
        expect(isPhoneNumber(input)).toBe(true);
        expect(input).toEqual({ text: "2015550123", country: "US" });
    });

    it("reads text of up to 250 characters", () => {
        const pad = (length: number): string =>
            `201${" ".repeat(length - 10)}5550123`;
        expect(isPhoneNumber({ text: pad(250), country: "US" })).toBe(true);
        expect(isPhoneNumber({ text: pad(251), country: "US" })).toBe(false);
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isPhoneNumber("1".repeat(100_000))).toBe(false);
        expect(
            isPhoneNumber({ text: "1".repeat(100_000), country: "US" }),
        ).toBe(false);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
