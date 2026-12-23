import { toPunycode } from "@sgx4u/encoding-toolkit";
import { describe, expect, it } from "vitest";
import { formatUrlForDisplay } from "./format-url-for-display.js";

describe("formatUrlForDisplay", () => {
    it.each([
        ["https://www.Example.com/", "example.com"],
        [
            "http://user:pw@example.com:8080/a/?q=1#h",
            "example.com:8080/a?q=1#h",
        ],
        ["https://google.com@evil.com/", "evil.com"],
        ["https://www.com", "www.com"],
        ["//www.a.com/x", "a.com/x"],
        ["localhost:3000/", "localhost:3000"],
        ["example.com/docs/", "example.com/docs"],
        ["/docs/", "/docs"],
        ["/docs/?a=1#b", "/docs?a=1#b"],
        ["/", "/"],
        ["", ""],
        [
            "https://a.com/%C3%A9%20%2F%3F%23%25%E2%80%AE/%FF",
            "a.com/é%20%2F%3F%23%25%E2%80%AE/%FF",
        ],
        ["/a\u202Eb c", "/a%E2%80%AEb%20c"],
        ["mailto:a@b.com?subject=Hi%20x", "a@b.com?subject=Hi%20x"],
        ["tel:+123", "+123"],
        ["ftp://a.com/x", "ftp://a.com/x"],
        ["javascript:alert(1)", "javascript:alert(1)"],
    ])("shows %j", (url, expected) => {
        expect(formatUrlForDisplay(url)).toBe(expected);
    });

    it.each([
        "bücher.de",
        "пример.рф",
        "日本語.jp",
        "한국.kr",
        "παράδειγμα.ελ",
    ])("shows the host %s in its letters", (host) => {
        expect(formatUrlForDisplay(`https://${toPunycode(host)}`)).toBe(host);
    });

    it.each(["аpple.com", "аррӏе.com", "ρay.com"])(
        "keeps the lookalike host %s in punycode",
        (host) => {
            expect(formatUrlForDisplay(`https://${host}`)).toBe(
                toPunycode(host),
            );
        },
    );

    it("cuts the rest and never the host", () => {
        const url = "https://example.com/abcdef";

        expect(formatUrlForDisplay({ url, maximumLength: 18 })).toBe(
            "example.com/abcdef",
        );
        expect(formatUrlForDisplay({ url, maximumLength: 14 })).toBe(
            "example.com/a…",
        );
        expect(formatUrlForDisplay({ url, maximumLength: 3 })).toBe(
            "example.com…",
        );
        expect(
            formatUrlForDisplay({
                url: "https://example.com",
                maximumLength: 3,
            }),
        ).toBe("example.com");
        expect(formatUrlForDisplay({ url: "/a😀😀", maximumLength: 4 })).toBe(
            "/a😀😀",
        );
        expect(formatUrlForDisplay({ url: "/a😀😀", maximumLength: 3 })).toBe(
            "/a…",
        );
    });

    it("gives undefined for a URL it cannot read", () => {
        expect(formatUrlForDisplay("http://[")).toBeUndefined();
    });

    it.each([0, -1, 2.5, Number.NaN])(
        "refuses the maximum length %d",
        (maximumLength) => {
            expect(() =>
                formatUrlForDisplay({ url: "a", maximumLength }),
            ).toThrow("formatUrlForDisplay: maximumLength");
        },
    );
});
