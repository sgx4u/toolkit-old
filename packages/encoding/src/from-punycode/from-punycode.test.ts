import { describe, expect, it } from "vitest";
import { fromPunycode } from "./from-punycode.js";

describe("fromPunycode", () => {
    it("decodes punycode labels", () => {
        expect(fromPunycode("hi")).toBe("hi");
        expect(fromPunycode("xn--mnchen-3ya")).toBe("münchen");
        expect(fromPunycode("xn--bcher-kva.example")).toBe("bücher.example");
        expect(fromPunycode("xn--bcher-kva.de")).toBe("bücher.de");
        expect(fromPunycode("XN--BCHER-KVA.DE")).toBe("bücher.de");
        expect(fromPunycode("e\u0301")).toBe("é");
        expect(fromPunycode("xn--e28h")).toBe("😀");
        expect(fromPunycode("example.com")).toBe("example.com");
    });

    it("reads the names DNS and certificates use", () => {
        expect(fromPunycode("_dmarc.example.com")).toBe("_dmarc.example.com");
        expect(fromPunycode("*.xn--bcher-kva.de")).toBe("*.bücher.de");
        expect(fromPunycode("xn--bcher-kva.de.")).toBe("bücher.de.");
        expect(fromPunycode("xn--bcher-kva。de")).toBe("bücher.de");
    });

    it("returns undefined for text that is not a domain or label", () => {
        expect(fromPunycode("")).toBeUndefined();
        expect(fromPunycode("👨‍👩‍👧")).toBeUndefined();
        expect(fromPunycode("xn--")).toBeUndefined();
        expect(fromPunycode("xn--z")).toBeUndefined();
        expect(fromPunycode("a..b")).toBeUndefined();
        expect(fromPunycode("xn--abc-")).toBeUndefined();
        expect(fromPunycode("xn--99999a")).toBeUndefined();
        expect(fromPunycode("xn--bcher-kva")).toBe("bücher");
        expect(fromPunycode("\uD800")).toBeUndefined();
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(fromPunycode(`xn--${"a".repeat(100_000)}`)).toBeUndefined();
        expect(Date.now() - started).toBeLessThan(3000);
    });
});
