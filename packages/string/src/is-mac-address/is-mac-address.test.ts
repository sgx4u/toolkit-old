import { describe, expect, it } from "vitest";
import { isMacAddress } from "./is-mac-address.js";

describe("isMacAddress", () => {
    it("matches every documented example", () => {
        expect(isMacAddress("aa:bb:cc:dd:ee:ff")).toBe(true);
        expect(isMacAddress("aabb.ccdd.eeff")).toBe(true);
        expect(isMacAddress("00:1a:2b:3c:4d:5e")).toBe(true);
        expect(isMacAddress({ text: "aabbccddeeff", format: "bare" })).toBe(
            true,
        );
        expect(isMacAddress("nope")).toBe(false);
    });

    it("accepts each format and rejects a mix", () => {
        expect(isMacAddress("aa-bb-cc-dd-ee-ff")).toBe(true);
        expect(
            isMacAddress({ text: "aa:bb:cc:dd:ee:ff", format: "colon" }),
        ).toBe(true);
        expect(
            isMacAddress({ text: "aa-bb-cc-dd-ee-ff", format: "hyphen" }),
        ).toBe(true);
        expect(isMacAddress({ text: "aabb.ccdd.eeff", format: "dot" })).toBe(
            true,
        );
        expect(
            isMacAddress({ text: "aa:bb:cc:dd:ee:ff", format: "bare" }),
        ).toBe(false);
        expect(isMacAddress("aa:bb-cc:dd:ee:ff")).toBe(false);
        expect(isMacAddress("aa:bb:cc:dd:ee:ff:00")).toBe(false);
        expect(isMacAddress("00:1a:2b")).toBe(false);
        expect(isMacAddress("zz:bb:cc:dd:ee:ff")).toBe(false);
        expect(isMacAddress("aabbccddeegg")).toBe(false);
        expect(isMacAddress("AA:BB:CC:DD:EE:FF")).toBe(true);
        expect(
            isMacAddress({
                text: "aa:bb:cc:dd:ee:ff",
                format: "nope" as never,
            }),
        ).toBe(false);
    });

    it("covers empty text, emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isMacAddress("")).toBe(false);
        expect(isMacAddress("👨‍👩‍👧")).toBe(false);
        expect(isMacAddress("e\u0301")).toBe(false);
        expect(isMacAddress("مرحبا")).toBe(false);
        expect(isMacAddress("你好")).toBe(false);
        expect(isMacAddress("aa:bb:cc:dd:ee:ff\r\n")).toBe(false);
        expect(isMacAddress("\uD800")).toBe(false);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "aabbccddeeff",
            format: "bare" as const,
        });
        expect(isMacAddress(input)).toBe(true);
        expect(input).toEqual({ text: "aabbccddeeff", format: "bare" });
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isMacAddress("a".repeat(100_000))).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
