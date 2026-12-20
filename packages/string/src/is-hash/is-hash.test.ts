import { describe, expect, it } from "vitest";
import { isHash } from "./is-hash.js";

describe("isHash", () => {
    it("matches every documented example", () => {
        expect(
            isHash({
                text: "d41d8cd98f00b204e9800998ecf8427e",
                algorithm: "md5",
            }),
        ).toBe(true);
        expect(isHash({ text: "a".repeat(32), algorithm: "md5" })).toBe(true);
        expect(isHash({ text: "zz", algorithm: "md5" })).toBe(false);
    });

    it("checks each algorithm length", () => {
        expect(isHash({ text: "a".repeat(40), algorithm: "sha1" })).toBe(true);
        expect(isHash({ text: "a".repeat(56), algorithm: "sha224" })).toBe(
            true,
        );
        expect(isHash({ text: "a".repeat(64), algorithm: "sha256" })).toBe(
            true,
        );
        expect(isHash({ text: "a".repeat(96), algorithm: "sha384" })).toBe(
            true,
        );
        expect(isHash({ text: "a".repeat(128), algorithm: "sha512" })).toBe(
            true,
        );
        expect(isHash({ text: "a".repeat(64), algorithm: "sha3-256" })).toBe(
            true,
        );
        expect(isHash({ text: "a".repeat(128), algorithm: "sha3-512" })).toBe(
            true,
        );
        expect(isHash({ text: "A".repeat(32), algorithm: "md5" })).toBe(true);
        expect(isHash({ text: "a".repeat(31), algorithm: "md5" })).toBe(false);
    });

    it("covers empty text, emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isHash({ text: "", algorithm: "md5" })).toBe(false);
        expect(isHash({ text: "👨‍👩‍👧".repeat(16), algorithm: "md5" })).toBe(false);
        expect(isHash({ text: "e\u0301".repeat(16), algorithm: "md5" })).toBe(
            false,
        );
        expect(isHash({ text: "مرحبا".repeat(16), algorithm: "md5" })).toBe(
            false,
        );
        expect(isHash({ text: "你好".repeat(16), algorithm: "md5" })).toBe(
            false,
        );
        expect(
            isHash({ text: `${"a".repeat(30)}\r\n`, algorithm: "md5" }),
        ).toBe(false);
        expect(isHash({ text: "\uD800", algorithm: "md5" })).toBe(false);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "a".repeat(32),
            algorithm: "md5" as const,
        });
        expect(isHash(input)).toBe(true);
        expect(input).toEqual({ text: "a".repeat(32), algorithm: "md5" });
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isHash({ text: "a".repeat(100_000), algorithm: "md5" })).toBe(
            false,
        );
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
