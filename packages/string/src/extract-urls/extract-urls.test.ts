import { describe, expect, it } from "vitest";
import { extractUrls } from "./extract-urls.js";

describe("extractUrls", () => {
    it("finds http URLs and strips sentence punctuation", () => {
        expect(extractUrls("See https://example.com/docs.")).toEqual([
            "https://example.com/docs",
        ]);
        expect(extractUrls("see https://example.com.")).toEqual([
            "https://example.com",
        ]);
        expect(extractUrls("none")).toEqual([]);
        expect(extractUrls("")).toEqual([]);
        expect(extractUrls("(https://example.com/a)")).toEqual([
            "https://example.com/a",
        ]);
        expect(extractUrls("see http://a.co/wiki/Foo_(bar).")).toEqual([
            "http://a.co/wiki/Foo_(bar)",
        ]);
    });

    it("handles lists, quotes and hidden characters", () => {
        expect(
            extractUrls("http://a.co,https://b.co/x;http://c.co/?a,b"),
        ).toEqual(["http://a.co", "https://b.co/x", "http://c.co/?a,b"]);
        expect(extractUrls("[x](https://a.co) [https://a.co/b]")).toEqual([
            "https://a.co",
            "https://a.co/b",
        ]);
        expect(extractUrls("https://foo, and")).toEqual([]);
        expect(extractUrls("https://")).toEqual([]);
        expect(extractUrls("👨‍👩‍👧")).toEqual([]);
        expect(extractUrls("https://a.co/\uD800")).toEqual(["https://a.co/"]);
        expect(extractUrls("HTTPS://a.co")).toEqual(["HTTPS://a.co"]);
        expect(extractUrls("see https://😀.example.com/x")).toEqual([
            "https://😀.example.com/x",
        ]);
        expect(extractUrls("https://example.xn--p1ai")).toEqual([
            "https://example.xn--p1ai",
        ]);
        expect(extractUrls("https://localhost")).toEqual([]);
        expect(extractUrls("https://example.com:443/path")).toEqual([
            "https://example.com:443/path",
        ]);
        expect(extractUrls("https://a.co/\u200b")).toEqual(["https://a.co/"]);
        expect(extractUrls("https://a.co/<x>")).toEqual(["https://a.co/"]);
        expect(extractUrls("https://a.co/?q[]=1]")).toEqual([
            "https://a.co/?q[]=1",
        ]);
        expect(extractUrls("http")).toEqual([]);
        expect(extractUrls("https://a.co/\u200c")).toEqual([
            "https://a.co/\u200c",
        ]);
        expect(extractUrls("https://a.co/\uDC00")).toEqual(["https://a.co/"]);
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(extractUrls(`https://${"a".repeat(100_000)}`)).toEqual([]);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
