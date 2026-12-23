import { describe, expect, it } from "vitest";
import { splitByLinks } from "./split-by-links.js";

describe("splitByLinks", () => {
    it("splits URLs and email addresses by default", () => {
        const text =
            "Read (https://a.com/x), mail ada@b.co or see www.c.org #go @d.";

        expect(splitByLinks(text)).toEqual([
            { kind: "text", text: "Read (" },
            { kind: "url", text: "https://a.com/x", href: "https://a.com/x" },
            { kind: "text", text: "), mail " },
            { kind: "email", text: "ada@b.co", href: "mailto:ada@b.co" },
            { kind: "text", text: " or see " },
            { kind: "url", text: "www.c.org", href: "https://www.c.org" },
            { kind: "text", text: " #go @d." },
        ]);
        expect(
            splitByLinks(text)
                .map((part) => part.text)
                .join(""),
        ).toBe(text);
    });

    it("splits whole tags that hold a zero-width joiner", () => {
        expect(
            splitByLinks({ text: "#می\u200cخوام!", kinds: ["hashtag"] }),
        ).toEqual([
            { kind: "hashtag", text: "#می\u200cخوام" },
            { kind: "text", text: "!" },
        ]);
    });

    it("splits the kinds asked for", () => {
        expect(
            splitByLinks({
                text: "#go @d https://a.com/#e",
                kinds: ["mention", "hashtag"],
            }),
        ).toEqual([
            { kind: "hashtag", text: "#go" },
            { kind: "text", text: " " },
            { kind: "mention", text: "@d" },
            { kind: "text", text: " https://a.com/#e" },
        ]);
        expect(splitByLinks({ text: "a@b.co", kinds: [] })).toEqual([
            { kind: "text", text: "a@b.co" },
        ]);
    });

    it("encodes the local part of a mail link", () => {
        expect(splitByLinks("a?bcc=b%40c@x.com")[0]?.href).toBe(
            "mailto:a%3Fbcc%3Db%2540c@x.com",
        );
    });

    it("handles empty and plain text", () => {
        expect(splitByLinks("")).toEqual([]);
        expect(splitByLinks("no links")).toEqual([
            { kind: "text", text: "no links" },
        ]);
    });

    it.each([
        "https://a.comhttps://b.com",
        "see www.a.comhttps://b.org now",
        "https://example.comhttp://example.org",
        "https://a.com.https://b.com",
    ])("splits two addresses written together in %j", (text) => {
        const parts = splitByLinks(text);

        expect(parts.filter((part) => part.kind === "url")).toHaveLength(2);
        expect(parts.map((part) => part.text).join("")).toBe(text);
    });

    it("gives the text back and never overlaps, whatever is joined", () => {
        const pieces = [
            "http://",
            "https://",
            "www.",
            "://",
            "http",
            "a",
            "b.com",
            ".",
            "@",
            "#",
            "/",
            "?",
            ":80",
            "*",
            "_",
            "~~",
            " ",
            ",",
            "(",
            ")",
            "。",
            "한",
        ];
        let state = 11;
        for (let round = 0; round < 20_000; round += 1) {
            let text = "";
            for (let count = 0; count < 9; count += 1) {
                state = (state * 48_271) % 2_147_483_647;
                text += pieces[state % pieces.length]!;
            }
            const parts = splitByLinks({
                text,
                kinds: ["url", "email", "mention", "hashtag"],
            });

            expect(parts.map((part) => part.text).join("")).toBe(text);
            expect(parts.every((part) => part.text.length > 0)).toBe(true);
        }
    });
});
