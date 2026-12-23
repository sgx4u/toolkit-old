import { describe, expect, it } from "vitest";
import { findAddresses } from "./addresses.util.js";

const every = ["url", "email", "mention", "hashtag"] as const;

function read(text: string): string[] {
    return findAddresses(text, every).map(
        (address) =>
            `${address.kind}:${text.slice(address.start, address.end)}`,
    );
}

describe("findAddresses", () => {
    it.each([
        ["https://x.com/docs#install", ["url:https://x.com/docs#install"]],
        ["https://medium.com/@ada/post", ["url:https://medium.com/@ada/post"]],
        ["https://a.com/?to=b@x.com", ["url:https://a.com/?to=b@x.com"]],
        ["http://localhost/#a @b", ["mention:@b"]],
        ["ftp://ada@example.com/#a", []],
        ["www.example.com/@ada.", ["url:www.example.com/@ada"]],
        ["(WWW.Example.com)", ["url:WWW.Example.com"]],
        ["看www.example.com。", ["url:www.example.com"]],
        ["www.com see.www.a.com awww.a.com", []],
        ["www.ada@example.com", ["email:www.ada@example.com"]],
        ["@ada@mastodon.social", ["mention:@ada"]],
        [
            "#tag@x #go-https://a.com",
            ["hashtag:#tag", "hashtag:#go", "url:https://a.com"],
        ],
        ["#tagshttps://a.com", ["hashtag:#tags", "url:https://a.com"]],
        ["a#b@x.com", ["email:a#b@x.com"]],
        ["ada@web.grün.de", []],
        ["https://a.com,www.b.com", ["url:https://a.com", "url:www.b.com"]],
    ])("reads %j", (text, expected) => {
        expect(read(text)).toEqual(expected);
    });

    it("keeps only the kinds asked for", () => {
        expect(findAddresses("#a https://b.com/#c", ["hashtag"])).toEqual([
            { kind: "hashtag", start: 0, end: 2 },
        ]);
        expect(findAddresses("#a", [])).toEqual([]);
    });

    it.each([
        "(www.".repeat(20_000),
        "http://".repeat(14_000),
        "://".repeat(33_000),
        "a@b.co ".repeat(14_000),
    ])("finishes a long hostile input quickly", (text) => {
        const started = Date.now();
        read(text);
        expect(Date.now() - started).toBeLessThan(2000);
    });
});
