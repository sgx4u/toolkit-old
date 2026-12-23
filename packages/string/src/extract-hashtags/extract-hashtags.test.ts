import { describe, expect, it } from "vitest";
import { extractHashtags } from "./extract-hashtags.js";

describe("extractHashtags", () => {
    it("finds hashtags", () => {
        expect(extractHashtags("#Hello #2")).toEqual(["#Hello", "#2"]);
        expect(extractHashtags("none")).toEqual([]);
        expect(extractHashtags("")).toEqual([]);
        expect(extractHashtags("#cafe\u0301 ok")).toEqual(["#cafe\u0301"]);
        expect(extractHashtags("x #日本 y")).toEqual(["#日本"]);
        expect(extractHashtags("#snake_case!")).toEqual(["#snake_case"]);
        expect(extractHashtags("##tag")).toEqual([]);
        expect(extractHashtags("👨‍👩‍👧")).toEqual([]);
        expect(extractHashtags("#\uD800")).toEqual([]);
        expect(extractHashtags("#😀")).toEqual([]);
        expect(extractHashtags("#a😀")).toEqual(["#a"]);
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(extractHashtags("#".repeat(100_000))).toEqual([]);
        expect(Date.now() - started).toBeLessThan(3000);
    });
});

describe("extractHashtags and addresses", () => {
    it("reads none inside a URL", () => {
        expect(extractHashtags("https://x.com/docs#install #go")).toEqual([
            "#go",
        ]);
    });
});
