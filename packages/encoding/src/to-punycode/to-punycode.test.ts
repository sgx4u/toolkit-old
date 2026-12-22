import { describe, expect, it } from "vitest";
import { toPunycode } from "./to-punycode.js";

describe("toPunycode", () => {
    it("encodes international labels and keeps ASCII labels", () => {
        expect(toPunycode("hi")).toBe("hi");
        expect(toPunycode("münchen")).toBe("xn--mnchen-3ya");
        expect(toPunycode("bücher.example")).toBe("xn--bcher-kva.example");
        expect(toPunycode("3")).toBe("3");
        expect(toPunycode("Example.COM")).toBe("example.com");
        expect(toPunycode("xn--mnchen-3ya")).toBe("xn--mnchen-3ya");
        expect(toPunycode("e\u0301")).toBe("xn--9ca");
        expect(toPunycode("مرحبا")).toBe("xn--mgbbop3h");
        expect(toPunycode("你好")).toBe("xn--6qq79v");
        expect(toPunycode("mu\u0308nchen")).toBe("xn--mnchen-3ya");
        expect(toPunycode("ｅｘａｍｐｌｅ")).toBe("example");
        expect(toPunycode("ß")).toBe("xn--zca");
    });

    it("reads the names DNS and certificates use", () => {
        expect(toPunycode("_dmarc.example.com")).toBe("_dmarc.example.com");
        expect(toPunycode("_sip._tcp.bücher.de")).toBe(
            "_sip._tcp.xn--bcher-kva.de",
        );
        expect(toPunycode("*.bücher.de")).toBe("*.xn--bcher-kva.de");
        expect(toPunycode("Example.com.")).toBe("example.com.");
        expect(toPunycode("例え。テスト")).toBe("xn--r8jz45g.xn--zckzah");
        expect(toPunycode("a｡b。")).toBe("a.b.");
    });

    it("returns undefined for a misplaced underscore, star or dot", () => {
        for (const name of [
            "*",
            "*.",
            "a.*.com",
            "*a.com",
            "a_b.com",
            "_",
            "__a.com",
            "_-a.com",
            "_bücher.de",
            `_${"a".repeat(63)}.com`,
            ".",
            "a..",
            ".a",
        ]) {
            expect(toPunycode(name)).toBeUndefined();
        }
    });

    it("returns undefined for text that is not a domain or label", () => {
        expect(toPunycode("")).toBeUndefined();
        expect(toPunycode("👨‍👩‍👧")).toBeUndefined();
        expect(toPunycode("a..b")).toBeUndefined();
        expect(toPunycode("not a domain")).toBeUndefined();
        expect(toPunycode("xn--z")).toBeUndefined();
        expect(toPunycode("\uD800")).toBeUndefined();
        expect(toPunycode("-a")).toBeUndefined();
        expect(toPunycode("a-")).toBeUndefined();
        expect(toPunycode("\u0301a")).toBeUndefined();
        expect(
            toPunycode(`a${"\u0301\u0316".repeat(100_000)}`),
        ).toBeUndefined();
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(toPunycode("a".repeat(100_000))).toBeUndefined();
        expect(Date.now() - started).toBeLessThan(3000);
    });
});
