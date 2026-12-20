import { describe, expect, it } from "vitest";
import { isUrl } from "./is-url.js";

describe("isUrl", () => {
    it("uses the URL parser and the default allow list", () => {
        expect(isUrl("https://example.com")).toBe(true);
        expect(isUrl("http://example.com/a")).toBe(true);
        expect(isUrl("https://example.com/path")).toBe(true);
        expect(isUrl("ftp://example.com")).toBe(false);
        expect(isUrl("example.com")).toBe(false);
        expect(isUrl({ text: "example.com", requireProtocol: false })).toBe(
            true,
        );
        expect(
            isUrl({ text: "example.com:8080/path", requireProtocol: false }),
        ).toBe(true);
        expect(isUrl("https://localhost")).toBe(false);
        expect(
            isUrl({
                text: "https://localhost",
                allowLocalhost: true,
                requireTopLevelDomain: false,
            }),
        ).toBe(true);
        expect(isUrl("http:example.com")).toBe(false);
    });

    const anyHost = {
        allowIp: true,
        allowCredentials: true,
        requireTopLevelDomain: false,
    };

    it.each([
        { text: "https://exa\u200bmple.com" },
        { text: "https://exa\u00admple.com" },
        { text: "https://ü\u200b.com" },
        { text: "https://%65xample.com" },
        { text: "https://ü%65.com" },
        { text: "https://@example.com" },
        { text: "https://:@example.com" },
        { text: "https://example.com:" },
        { text: "https://example.com:080" },
        { text: "https://example.com/\ud800" },
        { text: "https://127.1" },
        { text: "https://0x7f.0.0.1" },
        { text: "https://2130706433" },
        { text: "https://1.2.3.4." },
        { text: "https://１.2.3.4" },
        { text: `https://${"a".repeat(64)}.com` },
        { text: `https://${"abcdefg.".repeat(31)}abcdef` },
    ])("rejects $text", ({ text }) => {
        expect(isUrl({ text, ...anyHost })).toBe(false);
    });

    it.each([
        "HTTPS://EXAMPLE.COM:443/A",
        "https://example.com:0",
        "https://example.com.",
        "https://münchen.example/ü?ü#ü",
        "https://XN--MNCHEN-3YA.example",
        "https://user:secret@example.com:8080",
        "https://user@example.com?x=a@b:1",
        "https://[2001:DB8:0:0::1]:8080/",
        "https://[::1]",
        `https://${"a".repeat(63)}.com`,
        `https://${"abcdefg.".repeat(31)}abcde`,
        `https://${"abcdefg.".repeat(31)}abcde.`,
    ])("accepts %s", (text) => {
        expect(isUrl({ text, ...anyHost })).toBe(true);
    });

    it.each([
        { label: "é".repeat(50), expected: true },
        { label: "é".repeat(80), expected: false },
        { label: "a b", expected: false },
    ])(
        "measures the punycode of $label for any protocol",
        ({ label, expected }) => {
            for (const protocol of ["foo", "https"]) {
                expect(
                    isUrl({
                        text: `${protocol}://${label}.com`,
                        protocols: [protocol],
                    }),
                ).toBe(expected);
            }
        },
    );

    it("accepts a host of an unknown protocol that https could not have", () => {
        expect(
            isUrl({
                text: "foo://%zz",
                protocols: ["foo"],
                requireTopLevelDomain: false,
            }),
        ).toBe(true);
    });

    it.each(["https://localhost", "https://localhost.", "https://LOCALHOST."])(
        "reads %s as localhost",
        (text) => {
            expect(isUrl({ text, allowLocalhost: true })).toBe(true);
            expect(isUrl({ text, requireTopLevelDomain: false })).toBe(false);
        },
    );

    it.each([
        { input: "", expected: false },
        { input: "👨‍👩‍👧", expected: false },
        { input: "e\u0301", expected: false },
        { input: "\r\n", expected: false },
        { input: "\uD800", expected: false },
        { input: "مرحبا", expected: false },
        { input: "你好", expected: false },
    ])("returns the exact result for $input", ({ input, expected }) => {
        expect(isUrl(input)).toBe(expected);
    });

    it.each([
        {
            text: "https://user:secret@example.com",
            options: {},
            expected: false,
        },
        {
            text: "https://user:secret@example.com",
            options: { allowCredentials: true },
            expected: true,
        },
        {
            text: "mailto:a@b.com",
            options: { protocols: ["mailto"] },
            expected: false,
        },
        {
            text: "http://intranet",
            options: { requireTopLevelDomain: false },
            expected: true,
        },
        { text: "http://intranet", options: {}, expected: false },
        { text: "https://example.xn--p1ai", options: {}, expected: true },
        { text: "https://example.c0m", options: {}, expected: false },
        { text: "https://example..com", options: {}, expected: false },
        {
            text: "example.com",
            options: { requireProtocol: false },
            expected: true,
        },
        { text: "example.com", options: {}, expected: false },
        {
            text: "http://localhost",
            options: { allowLocalhost: true },
            expected: true,
        },
        {
            text: "http://127.0.0.1",
            options: { allowIp: true },
            expected: true,
        },
        {
            text: "http://[::1]",
            options: { allowIp: true },
            expected: true,
        },
        {
            text: "ftp://example.com",
            options: { protocols: ["FTP:"] },
            expected: true,
        },
        {
            text: "https://example.com/path?q=1#h",
            options: {},
            expected: true,
        },
        {
            text: "http://127.0.0.1",
            options: { allowIp: true, requireTopLevelDomain: false },
            expected: true,
        },
        {
            text: "http://[::1]",
            options: { allowIp: true, requireTopLevelDomain: false },
            expected: true,
        },
        {
            text: "http://localhost",
            options: { allowLocalhost: true, requireTopLevelDomain: false },
            expected: true,
        },
        {
            text: "https://user:pass@example.com",
            options: { allowCredentials: true },
            expected: true,
        },
        {
            text: "https://example.com.",
            options: { protocols: ["HTTPS:"] },
            expected: true,
        },
        { text: "not a url", options: {}, expected: false },
        { text: "http://a.xn--p1ai", options: {}, expected: true },
        { text: "http://a.xn--p1ai-", options: {}, expected: false },
        {
            text: "app://?id=1",
            options: { protocols: ["app"] },
            expected: false,
        },
        {
            text: "https://example.com",
            options: { protocols: [] },
            expected: false,
        },
        {
            text: "https://example.com",
            options: { protocols: [""] },
            expected: false,
        },
        { text: "https://", options: {}, expected: false },
        {
            text: "https://[not-ipv6]",
            options: { allowIp: true, requireTopLevelDomain: false },
            expected: false,
        },
    ])("returns $expected for $text", ({ text, options, expected }) => {
        expect(isUrl({ text, ...options })).toBe(expected);
    });

    it.each([
        " https://example.com",
        "https://example.com\n",
        "https://exa\tmple.com",
        "https://example.com/a b",
        "https://example.com/\0",
        "https:\\\\example.com",
        "https://example.com\\@evil.com",
        "http:example.com",
        "http:/example.com",
        "http:///example.com",
        "//example.com",
    ])("rejects parser-repaired text %s", (text) => {
        expect(isUrl(text)).toBe(false);
        expect(isUrl({ text, requireProtocol: false })).toBe(false);
    });

    it.each([
        { text: "example.com:8080/path", expected: true },
        { text: "example.com/?next=http://example.org", expected: true },
        { text: "http://example.com", expected: true },
        { text: "ftp://example.com", expected: false },
        { text: "mailto:user@example.com", expected: false },
        { text: "javascript:alert(1)", expected: false },
        { text: "", expected: false },
    ])(
        "returns $expected without a required protocol for $text",
        ({ text, expected }) => {
            expect(isUrl({ text, requireProtocol: false })).toBe(expected);
        },
    );

    it("does not change a frozen arguments object or protocol list", () => {
        const protocols = Object.freeze(["https"]);
        const input = Object.freeze({
            text: "https://example.com",
            protocols,
        });
        expect(isUrl(input)).toBe(true);
        expect(protocols).toEqual(["https"]);
        expect(input).toEqual({
            text: "https://example.com",
            protocols: ["https"],
        });
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isUrl(`https://${"a.".repeat(50_000)}com`)).toBe(false);
        expect(isUrl(`https://example.com/${"a".repeat(100_000)}`)).toBe(true);
        expect(isUrl("https://example.com/😀")).toBe(true);
        expect(isUrl("https://example.com/\uDC00")).toBe(false);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
