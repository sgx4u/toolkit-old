import { describe, expect, it } from "vitest";
import { unescapeHtmlEntities } from "./unescape-html-entities.js";

describe("unescapeHtmlEntities", () => {
    it("decodes names and numeric references", () => {
        expect(unescapeHtmlEntities("&amp;")).toBe("&");
        expect(unescapeHtmlEntities("&amp")).toBe("&");
        expect(unescapeHtmlEntities("&#60;")).toBe("<");
        expect(unescapeHtmlEntities("&#x3C;")).toBe("<");
        expect(unescapeHtmlEntities("&#60")).toBe("<");
        expect(unescapeHtmlEntities({ text: "&notit", level: "html5" })).toBe(
            "¬it",
        );
        expect(unescapeHtmlEntities({ text: "&auml;", level: "html5" })).toBe(
            "ä",
        );
        expect(unescapeHtmlEntities({ text: "&apos;", level: "html4" })).toBe(
            "&apos;",
        );
        expect(unescapeHtmlEntities("&#x80;&#0;")).toBe("€\uFFFD");
        expect(unescapeHtmlEntities("&#xAb;")).toBe("\u00ab");
        expect(unescapeHtmlEntities({ text: "'", level: "xml" })).toBe("'");
        expect(unescapeHtmlEntities({ text: "&lt;", level: "html4" })).toBe(
            "<",
        );
        expect(unescapeHtmlEntities("no entities")).toBe("no entities");
    });

    it("follows the HTML numeric and legacy rules", () => {
        expect(
            unescapeHtmlEntities({
                text: "&amp;&lt;&gt;&quot;&apos;",
                level: "xml",
            }),
        ).toBe(`&<>"'`);
        expect(unescapeHtmlEntities({ text: "&copy;", level: "xml" })).toBe(
            "&copy;",
        );
        expect(unescapeHtmlEntities("&copy;")).toBe("\u00a9");
        expect(unescapeHtmlEntities("&copy")).toBe("\u00a9");
        expect(unescapeHtmlEntities("&ampx")).toBe("&x");
        expect(unescapeHtmlEntities("&foo;")).toBe("&foo;");
        expect(unescapeHtmlEntities({ text: "&notit;", level: "html5" })).toBe(
            "¬it;",
        );
        expect(unescapeHtmlEntities({ text: "&copy", level: "xml" })).toBe(
            "&copy",
        );
        expect(unescapeHtmlEntities("&#xD800;")).toBe("\ufffd");
        expect(unescapeHtmlEntities("&#x10FFFF;")).toBe("\u{10ffff}");
        expect(unescapeHtmlEntities("&#x81;")).toBe("\u0081");
        expect(unescapeHtmlEntities("&#;")).toBe("&#;");
        expect(unescapeHtmlEntities("& &")).toBe("& &");
    });

    it("copies unicode text", () => {
        expect(unescapeHtmlEntities("")).toBe("");
        expect(unescapeHtmlEntities("👨‍👩‍👧")).toBe("👨‍👩‍👧");
        expect(unescapeHtmlEntities("e\u0301")).toBe("e\u0301");
        expect(unescapeHtmlEntities("a\r\nb")).toBe("a\r\nb");
        expect(unescapeHtmlEntities("\uD800")).toBe("\uD800");
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "&amp;", level: "html5" as const });
        expect(unescapeHtmlEntities(input)).toBe("&");
        expect(input).toEqual({ text: "&amp;", level: "html5" });
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(unescapeHtmlEntities("&".repeat(100_000))).toHaveLength(100_000);
        expect(Date.now() - started).toBeLessThan(3000);
    });
});
