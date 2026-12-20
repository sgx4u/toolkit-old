import { describe, expect, it } from "vitest";
import { isEmail } from "./is-email.js";

describe("isEmail", () => {
    it("accepts practical addresses and rejects RFC-odd ones", () => {
        expect(isEmail("user@example.com")).toBe(true);
        expect(isEmail("user.name+tag@example.co.uk")).toBe(true);
        expect(isEmail("user@localhost")).toBe(false);
        expect(
            isEmail({ text: "user@localhost", requireTopLevelDomain: false }),
        ).toBe(true);
        expect(isEmail("a@b")).toBe(false);
        expect(isEmail("userexample.com")).toBe(false);
        expect(isEmail("user@@example.com")).toBe(false);
        expect(isEmail("user name@example.com")).toBe(false);
        expect(isEmail("not an email")).toBe(false);
        expect(
            isEmail({
                text: "Ada <ada@example.com>",
                allowDisplayName: true,
            }),
        ).toBe(true);
    });

    it.each([
        { input: "", expected: false },
        { input: "👨‍👩‍👧", expected: false },
        { input: "e\u0301", expected: false },
        { input: "\r\n", expected: false },
        { input: "\uD800", expected: false },
        { input: "مرحبا", expected: false },
        { input: "你好", expected: false },
    ])("returns the exact result for $input", ({ input, expected }) => {
        expect(isEmail(input)).toBe(expected);
    });

    it.each([
        {
            text: "Name <a@b.com>",
            options: {},
            expected: false,
        },
        {
            text: "Name <a@b.com>",
            options: { allowDisplayName: true },
            expected: true,
        },
        {
            text: "<a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
        },
        {
            text: "a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
        },
        {
            text: "Name <a@b.com",
            options: { allowDisplayName: true },
            expected: false,
        },
        {
            text: "Name < >",
            options: { allowDisplayName: true },
            expected: false,
        },
        {
            text: " <a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
        },
        {
            text: "A<B <a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
        },
        {
            text: `${"a".repeat(65)}@b.com`,
            options: {},
            expected: false,
        },
        {
            text: `${"a".repeat(64)}@b.com`,
            options: {},
            expected: true,
        },
        {
            text: "a@[1.2.3.4]",
            options: {},
            expected: false,
        },
        {
            text: "a@[1.2.3.4]",
            options: { allowIpDomain: true },
            expected: true,
        },
        {
            text: "a@[::1]",
            options: { allowIpDomain: true },
            expected: true,
        },
        {
            text: "a@[nope]",
            options: { allowIpDomain: true },
            expected: false,
        },
        {
            text: "a@b_c.com",
            options: {},
            expected: false,
        },
        {
            text: "adá@example.com",
            options: { allowUtf8LocalPart: false },
            expected: false,
        },
        {
            text: "adá@example.com",
            options: {},
            expected: true,
        },
        {
            text: "<>",
            options: {},
            expected: false,
        },
        {
            text: ".user@example.com",
            options: {},
            expected: false,
        },
        {
            text: "user.@example.com",
            options: {},
            expected: false,
        },
        {
            text: "user..name@example.com",
            options: {},
            expected: false,
        },
        {
            text: "user@.example.com",
            options: {},
            expected: false,
        },
        {
            text: "user@example.com.",
            options: {},
            expected: false,
        },
        {
            text: "user@exam ple.com",
            options: {},
            expected: false,
        },
        {
            text: "Na\nme <a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
        },
        {
            text: `a@${"a".repeat(250)}.com`,
            options: {},
            expected: false,
        },
    ])("returns $expected for $text", ({ text, options, expected }) => {
        expect(isEmail({ text, ...options })).toBe(expected);
    });

    it("accepts punycode and rejects international domains by default", () => {
        expect(isEmail("a@b.xn--p1ai")).toBe(true);
        expect(isEmail("a@b.XN--P1AI")).toBe(true);
        expect(isEmail("a@b.xn--ab-")).toBe(false);
        expect(isEmail("a@example.中国")).toBe(false);
        expect(isEmail("a@münchen.de")).toBe(false);
        expect(isEmail("a@xn--mnchen-3ya.xn--fiqs8s")).toBe(true);
        expect(
            isEmail({
                text: "user@exam_ple.com",
                requireTopLevelDomain: false,
            }),
        ).toBe(false);
    });

    it.each([
        { text: "a@münchen.de", expected: true },
        { text: "a@例え.テスト", expected: true },
        { text: "a@उदाहरण.भारत", expected: true },
        { text: "a@xn--mnchen-3ya.xn--fiqs8s", expected: true },
        { text: "a@example.com", expected: true },
        { text: "a@-münchen.de", expected: false },
        { text: "a@münchen", expected: false },
        { text: "a@mün chen.de", expected: false },
        { text: "a@münchen.d3", expected: false },
        { text: "a@ü.é", expected: false },
        { text: "a@ü.e\u0301", expected: false },
        { text: "a@❤.com", expected: false },
        { text: "😀@example.com", expected: false },
    ])(
        "returns $expected for $text with an international domain",
        ({ text, expected }) => {
            expect(isEmail({ text, allowInternationalDomain: true })).toBe(
                expected,
            );
        },
    );

    it("accepts a single international label when no top level is required", () => {
        expect(
            isEmail({
                text: "a@münchen",
                allowInternationalDomain: true,
                requireTopLevelDomain: false,
            }),
        ).toBe(true);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "user@example.com",
            allowDisplayName: false,
        });
        expect(isEmail(input)).toBe(true);
        expect(input).toEqual({
            text: "user@example.com",
            allowDisplayName: false,
        });
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isEmail(`${"a.".repeat(50_000)}@example.com`)).toBe(false);
        expect(isEmail(`a@${"a.".repeat(50_000)}com`)).toBe(false);
        expect(performance.now() - start).toBeLessThan(1000);
    });

    it("measures an international domain as the punycode DNS stores", () => {
        expect(
            isEmail({
                text: `u@${"ü".repeat(58)}.de`,
                allowInternationalDomain: true,
            }),
        ).toBe(false);
        expect(
            isEmail({
                text: `u@${"ü".repeat(40)}.de`,
                allowInternationalDomain: true,
            }),
        ).toBe(true);
    });
});
