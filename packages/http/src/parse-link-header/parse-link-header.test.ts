import { describe, expect, it } from "vitest";
import { parseLinkHeader } from "./parse-link-header.js";

describe("parseLinkHeader", () => {
    it("reads links, rel lists and quoted titles", () => {
        expect(
            parseLinkHeader('<https://example.com/page/2>; rel="next"'),
        ).toEqual([
            {
                url: "https://example.com/page/2",
                rel: ["next"],
                parameters: {},
            },
        ]);
        expect(
            parseLinkHeader(
                '<https://example.com/page/2>; rel="next last"; title="a, b"',
            ),
        ).toEqual([
            {
                url: "https://example.com/page/2",
                rel: ["next", "last"],
                parameters: { title: "a, b" },
            },
        ]);
        expect(
            parseLinkHeader(
                "<https://example.com/1>; rel=next, <https://example.com/3>; rel=prev",
            ),
        ).toEqual([
            { url: "https://example.com/1", rel: ["next"], parameters: {} },
            { url: "https://example.com/3", rel: ["prev"], parameters: {} },
        ]);
    });

    it("still reads later links after an unclosed < or quote", () => {
        const expected = [
            { url: "https://ok.example", rel: ["next"], parameters: {} },
            { url: "https://also.example", rel: ["prev"], parameters: {} },
        ];
        expect(
            parseLinkHeader(
                "<https://ok.example>; rel=next, <unclosed, <https://also.example>; rel=prev",
            ),
        ).toEqual(expected);
        expect(
            parseLinkHeader(
                '<https://ok.example>; rel=next, <https://example.com>; title="unclosed, <https://also.example>; rel=prev',
            ),
        ).toEqual(expected);
    });

    it("reads long malformed headers in linear time", () => {
        for (const header of [
            `${"<a".repeat(50_000)}>`,
            `${'<a>; t="'.repeat(10_000)}`,
            '"'.repeat(100_000),
            `${"<a, ".repeat(25_000)}>`,
        ]) {
            const started = performance.now();
            parseLinkHeader(header);
            expect(performance.now() - started).toBeLessThan(1000);
        }
    });

    it("keeps commas inside URLs and decodes title*", () => {
        expect(
            parseLinkHeader('<https://example.com/a,b>; rel="next"')[0]?.url,
        ).toBe("https://example.com/a,b");
        expect(
            parseLinkHeader(
                "<https://example.com>; rel=next; title*=UTF-8''%E2%82%AC",
            )[0]?.parameters["title*"],
        ).toBe("€");
        expect(
            parseLinkHeader(
                "<https://example.com>; rel=next; title*=UTF-8''%ZZ",
            )[0]?.parameters["title*"],
        ).toBe("UTF-8''%ZZ");
    });

    it("lowercases names, keeps the first repeated parameter and skips a bad link", () => {
        expect(
            parseLinkHeader('<https://example.com>; REL="NEXT"')[0]?.rel,
        ).toEqual(["next"]);
        expect(
            parseLinkHeader('<https://example.com>; rel="next"; rel="prev"')[0]
                ?.rel,
        ).toEqual(["next"]);
        expect(
            parseLinkHeader(
                '<https://ok.example>; rel="next", broken, <https://also.example>; rel="prev"',
            ).map((link) => link.url),
        ).toEqual(["https://ok.example", "https://also.example"]);
        expect(parseLinkHeader("")).toEqual([]);
        expect(
            parseLinkHeader(
                '<https://example.com/a>; rel="next"; title="say \\"hi\\""',
            )[0]?.parameters.title,
        ).toBe('say "hi"');
        expect(parseLinkHeader("<https://example.com>; rel")).toEqual([
            { url: "https://example.com", rel: [], parameters: {} },
        ]);
    });

    it("finds the next URL", () => {
        const links = parseLinkHeader('<https://example.com/2>; rel="next"');
        expect(links.find((link) => link.rel.includes("next"))?.url).toBe(
            "https://example.com/2",
        );
    });
});
