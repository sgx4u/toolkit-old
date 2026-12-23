import { describe, expect, it } from "vitest";
import { matchesUrlPattern } from "./matches-url-pattern.js";

describe("matchesUrlPattern", () => {
    it.each([
        ["https://*.example.com", "https://a.example.com/x/y?q=1#h"],
        ["https://*.Example.com", "HTTPS://A.EXAMPLE.COM"],
        ["https://example.com", "https://example.com:443/a"],
        ["https://example.com:443", "https://example.com"],
        ["http://localhost:*", "http://localhost:5173/a"],
        ["http://[::1]:3000", "http://[::1]:3000/"],
        ["https://bücher.de", "https://xn--bcher-kva.de"],
        ["https://a.com/", "https://a.com"],
        ["https://a.com/files/**", "https://a.com/files"],
        ["https://a.com/files/**", "https://a.com/files/a/b/"],
        ["https://a.com/**/*.png", "https://a.com/a/b/c.png"],
        ["https://a.com/u/*/p", "https://a.com/u/1/p"],
        ["https://a.com/a%20b", "https://a.com/a b"],
        ["myapp://open/*", "myapp://open/1"],
    ])("allows by %s the URL %s", (pattern, url) => {
        expect(matchesUrlPattern({ url, patterns: [pattern] })).toBe(true);
    });

    it.each([
        ["https://*.example.com", "https://example.com"],
        ["https://*.example.com", "https://evil-example.com"],
        ["https://*.example.com", "https://a.b.example.com"],
        ["https://*.example.com", "https://a.example.com.evil.com"],
        ["https://*.example.com", "https://a.example.com."],
        ["https://*.example.com", "https://evil.com\\@a.example.com"],
        ["https://*.example.com", "https://evil.com/.example.com"],
        ["https://*.example.com", "https://evil.com?.example.com"],
        ["https://*.example.com", "http://a.example.com"],
        ["https://*.example.com", "https://a.example.com:8443"],
        ["https://*.example.com", "https://u@a.example.com"],
        ["https://example.com", "https://example.com@evil.com"],
        ["https://example.com", "https://exаmple.com"],
        ["https://example.com", "//example.com"],
        ["https://example.com", "/a"],
        ["https://example.com", "not a url"],
        ["https://a.com/", "https://a.com/x"],
        ["https://a.com/files/**", "https://a.com/files/../secret"],
        ["https://a.com/files/**", "https://a.com/files/%2e%2e/secret"],
        ["https://a.com/files/**", "https://a.com/files/..%2Fsecret"],
        ["https://a.com/files/**", "https://a.com/files/a%5C..%5Cb"],
        ["https://a.com/u/*", "https://a.com/u/1/2"],
        ["https://a.com/u/*", "https://a.com/u//"],
        ["https://a.com/*.png", "https://a.com/a.jpg"],
    ])("refuses by %s the URL %s", (pattern, url) => {
        expect(matchesUrlPattern({ url, patterns: [pattern] })).toBe(false);
    });

    it("needs one pattern of the list", () => {
        const patterns = ["https://a.com", "https://b.com"];

        expect(matchesUrlPattern({ url: "https://b.com", patterns })).toBe(
            true,
        );
        expect(matchesUrlPattern({ url: "https://b.com", patterns: [] })).toBe(
            false,
        );
    });

    it.each([
        "example.com",
        "*://a.com",
        "https://",
        "https://*example.com",
        "https://u@a.com",
        "https://a.com?x",
        "https://a.com#x",
        "https://a.com:x",
        "https://a.com:99999",
        "https://a b.com",
    ])("refuses the pattern %j", (pattern) => {
        expect(() =>
            matchesUrlPattern({
                url: "https://a.com",
                patterns: ["https://a.com", pattern],
            }),
        ).toThrow("matchesUrlPattern: patterns must be");
    });

    it.each(["%2e%2e%2f%ff", "..%2F%FFsecret", "..%5C%C0", "%ff%2F.%2E"])(
        "refuses .. next to an escape that is not UTF-8, %s",
        (segment) => {
            expect(
                matchesUrlPattern({
                    url: `https://a.com/files/${segment}`,
                    patterns: ["https://a.com/files/**"],
                }),
            ).toBe(false);
        },
    );
});
