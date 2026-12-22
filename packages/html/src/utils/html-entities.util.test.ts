import { describe, expect, it } from "vitest";
import {
    escapeHtmlEntityText,
    unescapeHtmlEntityText,
} from "./html-entities.util.js";

describe("html entities", () => {
    it("escapes and unescapes at each level", () => {
        expect(escapeHtmlEntityText({ text: "<", level: "html5" })).toBe(
            "&lt;",
        );
        expect(escapeHtmlEntityText({ text: "'", level: "xml" })).toBe(
            "&apos;",
        );
        expect(unescapeHtmlEntityText({ text: "&amp;", level: "html5" })).toBe(
            "&",
        );
        expect(unescapeHtmlEntityText({ text: "&copy;", level: "html4" })).toBe(
            "\u00a9",
        );
        expect(unescapeHtmlEntityText({ text: "&#x80;", level: "xml" })).toBe(
            "€",
        );
    });
});
