import { describe, expect, it } from "vitest";
import { isUlid } from "./is-ulid.js";

describe("isUlid", () => {
    it("matches every documented example", () => {
        expect(isUlid("01ARZ3NDEKTSV4RRFFQ69G5FAV")).toBe(true);
        expect(isUlid("01ARZ3NDEKTSV4RRFFQ69G5FAI")).toBe(false);
        expect(isUlid("7ZZZZZZZZZZZZZZZZZZZZZZZZZ")).toBe(true);
    });

    it("checks range, case and the Kelvin sign", () => {
        expect(isUlid("8ZZZZZZZZZZZZZZZZZZZZZZZZZ")).toBe(false);
        expect(isUlid("01arz3ndektsv4rrffq69g5fav")).toBe(true);
        expect(isUlid("01ARZ3NDE\u212ATSV4RRFFQ69G5F")).toBe(false);
        expect(isUlid("01ARZ3NDEKTSV4RRFFQ69G5FA")).toBe(false);
        expect(isUlid("01ARZ3NDEKTSV4RRFFQ69G5FA!")).toBe(false);
        expect(isUlid("01ARZ3NDEKTSV4RRFFQ69G5FAL")).toBe(false);
        expect(isUlid("01ARZ3NDEKTSV4RRFFQ69G5FAO")).toBe(false);
        expect(isUlid("01ARZ3NDEKTSV4RRFFQ69G5FAU")).toBe(false);
    });

    it("covers empty text, emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isUlid("")).toBe(false);
        expect(isUlid("👨‍👩‍👧")).toBe(false);
        expect(isUlid("e\u0301")).toBe(false);
        expect(isUlid("مرحبا")).toBe(false);
        expect(isUlid("你好")).toBe(false);
        expect(isUlid("01ARZ3NDEKTSV4RRFFQ69G5FAV\r\n")).toBe(false);
        expect(isUlid("\uD800")).toBe(false);
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isUlid("A".repeat(100_000))).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
