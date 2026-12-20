import { describe, expect, it } from "vitest";
import {
    fitsDnsLengths,
    hasNonAscii,
    isAsciiHostnameLabel,
    isAsciiTopLevelLabel,
    isInternationalHostnameLabel,
    isTopLevelLabel,
    isUnderscoreHostnameLabel,
} from "./hostname.util.js";

describe("hostname labels", () => {
    it("accepts ASCII labels and rejects hyphens at the edges", () => {
        expect(isAsciiHostnameLabel("example")).toBe(true);
        expect(isAsciiHostnameLabel("a")).toBe(true);
        expect(isAsciiHostnameLabel("a-b")).toBe(true);
        expect(isAsciiHostnameLabel("")).toBe(false);
        expect(isAsciiHostnameLabel("-bad")).toBe(false);
        expect(isAsciiHostnameLabel("bad-")).toBe(false);
        expect(isAsciiHostnameLabel("a_b")).toBe(false);
        expect(isAsciiHostnameLabel("a".repeat(64))).toBe(false);
        expect(isAsciiHostnameLabel("a".repeat(63))).toBe(true);
    });

    it("accepts international and underscore labels", () => {
        expect(isInternationalHostnameLabel("münchen")).toBe(true);
        expect(isInternationalHostnameLabel("例え")).toBe(true);
        expect(isInternationalHostnameLabel("-bad")).toBe(false);
        expect(isInternationalHostnameLabel("")).toBe(false);
        expect(isInternationalHostnameLabel("a".repeat(64))).toBe(false);
        expect(isUnderscoreHostnameLabel("a_b")).toBe(true);
        expect(isUnderscoreHostnameLabel("_ab")).toBe(true);
        expect(isUnderscoreHostnameLabel("ab_")).toBe(true);
        expect(isInternationalHostnameLabel("a_b")).toBe(false);
        expect(isInternationalHostnameLabel("\u0301a")).toBe(false);
        expect(isInternationalHostnameLabel("a b")).toBe(false);
        expect(isInternationalHostnameLabel("❤")).toBe(false);
    });

    it("accepts letter and punycode top-level labels", () => {
        expect(isTopLevelLabel("de")).toBe(true);
        expect(isTopLevelLabel("भारत")).toBe(true);
        expect(isTopLevelLabel("xn--p1ai")).toBe(true);
        expect(isTopLevelLabel("XN--P1AI")).toBe(true);
        expect(isTopLevelLabel("a")).toBe(false);
        expect(isTopLevelLabel("c0m")).toBe(false);
        expect(isTopLevelLabel("xn--ab-")).toBe(false);
        expect(isTopLevelLabel("xn--p1a!")).toBe(false);
        expect(isTopLevelLabel("xn--añ")).toBe(true);
        expect(isAsciiTopLevelLabel("xn--münchen")).toBe(false);
        expect(isInternationalHostnameLabel("a-")).toBe(false);
        expect(isInternationalHostnameLabel("a!b")).toBe(false);
        expect(isUnderscoreHostnameLabel("a!b")).toBe(false);
        expect(isInternationalHostnameLabel("a")).toBe(true);
        expect(isUnderscoreHostnameLabel("")).toBe(false);
        expect(isTopLevelLabel("é")).toBe(false);
        expect(isTopLevelLabel("e\u0301")).toBe(false);
        expect(isTopLevelLabel("e\u0301a")).toBe(true);
        expect(isTopLevelLabel("\u0301a")).toBe(false);
        expect(isTopLevelLabel("d3")).toBe(false);
        expect(isTopLevelLabel("xn--a")).toBe(false);
        expect(isTopLevelLabel("123456")).toBe(false);
        expect(isAsciiTopLevelLabel("123456")).toBe(false);
        expect(isInternationalHostnameLabel("a\u0301b")).toBe(true);
        expect(isAsciiHostnameLabel("a!")).toBe(false);
        expect(isAsciiTopLevelLabel("COM")).toBe(true);
        expect(isAsciiTopLevelLabel("xn--p1ai")).toBe(true);
        expect(isAsciiTopLevelLabel("c0m")).toBe(false);
        expect(isAsciiTopLevelLabel("a")).toBe(false);
        expect(isAsciiTopLevelLabel("")).toBe(false);
        expect(hasNonAscii("abc")).toBe(false);
        expect(hasNonAscii("münchen")).toBe(true);
    });

    it("measures labels in their ASCII form", () => {
        expect(fitsDnsLengths(["münchen", "de"])).toBe(true);
        expect(fitsDnsLengths(["ü".repeat(58), "de"])).toBe(false);
        expect(fitsDnsLengths(["a".repeat(63), "de"])).toBe(true);
        expect(fitsDnsLengths(["a".repeat(64), "de"])).toBe(false);
        expect(
            fitsDnsLengths(Array.from({ length: 5 }, () => "a".repeat(50))),
        ).toBe(false);
        expect(fitsDnsLengths(["a_ü", "de"])).toBe(true);
    });
});
