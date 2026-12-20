import { describe, expect, it } from "vitest";
import { isJwt } from "./is-jwt.js";

describe("isJwt", () => {
    it("matches every documented example", () => {
        expect(isJwt("eyJhbGciOiJub25lIn0.e30.")).toBe(true);
        expect(isJwt("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2ln")).toBe(true);
        expect(isJwt("a.b")).toBe(false);
    });

    it("accepts three base64url parts", () => {
        expect(isJwt("eyJ.eyJ.sig")).toBe(true);
        expect(isJwt("a-_B.c-_D.e-_F")).toBe(true);
        expect(isJwt("bm90IGpzb24.e30.c2ln")).toBe(true);
    });

    it("rejects padding and standard base64 characters", () => {
        expect(isJwt("eyJ0eXAiOiJKV1QifQ==.e30.c2ln")).toBe(false);
        expect(isJwt("eyJ.e30=.c2ln")).toBe(false);
        expect(isJwt("a+b/.e30.c2ln")).toBe(false);
    });

    it("accepts an empty signature and rejects an empty header or payload", () => {
        expect(isJwt("eyJhbGciOiJub25lIn0.e30.")).toBe(true);
        expect(isJwt("..")).toBe(false);
        expect(isJwt(".e30.c2ln")).toBe(false);
        expect(isJwt("eyJhbGciOiJub25lIn0..c2ln")).toBe(false);
    });

    it("rejects a stray length and the wrong number of parts", () => {
        expect(isJwt("a.e30.c2ln")).toBe(false);
        expect(isJwt("eyJ.e30.abcde")).toBe(false);
        expect(isJwt("a.b.c.d")).toBe(false);
        expect(isJwt("abc")).toBe(false);
        expect(isJwt("aaa.bbb.cc!")).toBe(false);
    });

    it("covers empty text, emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isJwt("")).toBe(false);
        expect(isJwt("👨‍👩‍👧")).toBe(false);
        expect(isJwt("e\u0301")).toBe(false);
        expect(isJwt("مرحبا")).toBe(false);
        expect(isJwt("你好")).toBe(false);
        expect(isJwt("eyJ.eyJ.sig\r\n")).toBe(false);
        expect(isJwt("\uD800")).toBe(false);
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isJwt(`${"a".repeat(100_000)}.b.c`)).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
