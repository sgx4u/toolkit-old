import { describe, expect, it } from "vitest";
import { decodeBase64 } from "../decode-base64/decode-base64.js";
import { encodeBase64 } from "./encode-base64.js";

describe("encodeBase64", () => {
    it("encodes text as standard Base64", () => {
        expect(encodeBase64("hi")).toBe("aGk=");
        expect(encodeBase64("a")).toBe("YQ==");
        expect(encodeBase64("ab")).toBe("YWI=");
        expect(encodeBase64("abc")).toBe("YWJj");
        expect(encodeBase64("")).toBe("");
        expect(decodeBase64(encodeBase64("münchen"))).toBe("münchen");
    });

    it("encodes unicode text", () => {
        expect(encodeBase64("👨‍👩‍👧")).toBe("8J+RqOKAjfCfkanigI3wn5Gn");
        expect(encodeBase64("e\u0301")).toBe("ZcyB");
        expect(encodeBase64("a\r\nb")).toBe("YQ0KYg==");
        expect(encodeBase64("\uD800")).toBe("77+9");
    });

    it("finishes a long input quickly", () => {
        const started = Date.now();
        expect(encodeBase64("a".repeat(100_000)).length).toBeGreaterThan(0);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
