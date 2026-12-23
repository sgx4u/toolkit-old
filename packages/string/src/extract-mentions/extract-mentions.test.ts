import { describe, expect, it } from "vitest";
import { extractMentions } from "./extract-mentions.js";

describe("extractMentions", () => {
    it("finds mentions and skips an email local part", () => {
        expect(extractMentions("hi @ada and @bob")).toEqual(["@ada", "@bob"]);
        expect(extractMentions("none")).toEqual([]);
        expect(extractMentions("")).toEqual([]);
        expect(extractMentions("hi @jose\u0301!")).toEqual(["@jose\u0301"]);
        expect(extractMentions("e\u0301@ada")).toEqual([]);
        expect(extractMentions("user@example.com")).toEqual([]);
        expect(extractMentions("👨‍👩‍👧")).toEqual([]);
        expect(extractMentions("@\uD800")).toEqual([]);
        expect(extractMentions("@😀")).toEqual([]);
        expect(extractMentions("😀@ada")).toEqual(["@ada"]);
        expect(extractMentions("@ada😀")).toEqual(["@ada"]);
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(extractMentions("@".repeat(100_000))).toEqual([]);
        expect(Date.now() - started).toBeLessThan(3000);
    });
});

describe("extractMentions and addresses", () => {
    it("reads none inside a URL", () => {
        expect(extractMentions("https://medium.com/@ada/post @bo")).toEqual([
            "@bo",
        ]);
    });
});
