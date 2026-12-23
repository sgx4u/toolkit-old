import { describe, expect, it } from "vitest";
import { extractHtmlMetadata } from "./extract-html-metadata.js";

const page = `<!doctype html>
<html lang="en-GB"><head>
<title>Plain title</title>
<meta name="description" content="Plain">
<meta name="twitter:title" content="Twitter">
<meta property="og:title" content="  Open &amp;
 Graph ">
<meta property="og:description" content="">
<meta name="twitter:description" content="From Twitter">
<meta property="og:image" content="javascript:alert(1)">
<meta name="twitter:image" content="img/a.png">
<meta property="OG:Site_Name" content="Site">
<meta property="og:type" content="article">
<link rel="apple-touch-icon" href="/touch.png">
<link rel="shortcut ICON" href="//cdn.a.com/i.ico">
<link rel="canonical" href="?id=1">
</head><body><svg><title>Picture</title></svg></body></html>`;

describe("extractHtmlMetadata", () => {
    it("takes Open Graph, then Twitter, then plain tags", () => {
        expect(
            extractHtmlMetadata({
                html: page,
                baseUrl: "https://a.com/blog/post",
            }),
        ).toEqual({
            title: "Open & Graph",
            description: "From Twitter",
            image: "https://a.com/blog/img/a.png",
            siteName: "Site",
            canonicalUrl: "https://a.com/blog/post?id=1",
            icon: "https://cdn.a.com/i.ico",
            language: "en-GB",
            type: "article",
        });
    });

    it("keeps relative addresses without a base", () => {
        expect(extractHtmlMetadata(page)).toMatchObject({
            image: "img/a.png",
            canonicalUrl: "?id=1",
            icon: "//cdn.a.com/i.ico",
        });
    });

    it("gives {} for a page that says nothing", () => {
        expect(extractHtmlMetadata("")).toStrictEqual({});
        expect(extractHtmlMetadata("<p>x</p><meta content=y>")).toStrictEqual(
            {},
        );
        expect(
            extractHtmlMetadata('<title> </title><meta name="description">'),
        ).toStrictEqual({});
    });

    it("reads the base of the page and the locale", () => {
        expect(
            extractHtmlMetadata({
                html: '<base href="/assets/"><link rel=icon href=i.png><meta property=og:locale content=pt_BR><meta property=og:url content=https://b.com/x>',
                baseUrl: "https://a.com/p",
            }),
        ).toEqual({
            icon: "https://a.com/assets/i.png",
            language: "pt-BR",
            canonicalUrl: "https://b.com/x",
        });
    });

    it("passes over addresses that are not web addresses", () => {
        const html =
            '<base href="javascript:x"><link rel=icon href="data:image/png;base64,AA"><meta property=og:url content=" JaVa&#9;ScRiPt:x"><meta property=og:image content="a.png">';

        expect(
            extractHtmlMetadata({ html, baseUrl: "https://a.com" }),
        ).toStrictEqual({ image: "https://a.com/a.png" });
        expect(extractHtmlMetadata(html)).toStrictEqual({ image: "a.png" });
    });

    it("does not take a meta tag for another tag", () => {
        expect(
            extractHtmlMetadata(
                "<meta name=icon content=x.png><meta name=base content=https://b.com><meta name=title content=M><title>T</title><link rel=icon href=i.png>",
            ),
        ).toEqual({ title: "T", icon: "i.png" });
    });

    it("passes over an address that cannot be read", () => {
        expect(
            extractHtmlMetadata({
                html: '<base href="http://[bad"><meta property=og:image content="http://[bad"><meta name=twitter:image content=a.png>',
                baseUrl: "https://a.com/p",
            }),
        ).toEqual({ image: "https://a.com/a.png" });
    });

    it("keeps an address as written for a base that is not one", () => {
        expect(
            extractHtmlMetadata({
                html: "<link rel=icon href=i.png>",
                baseUrl: "not a url",
            }),
        ).toEqual({ icon: "i.png" });
    });

    it("passes over a very long base of the page", () => {
        const html = `<base href="https://b.com/${"a".repeat(2000)}/"><meta property="og:image" content="c.png">`;

        expect(
            extractHtmlMetadata({ html, baseUrl: "https://a.com/p" }),
        ).toEqual({ image: "https://a.com/c.png" });
    });
});
