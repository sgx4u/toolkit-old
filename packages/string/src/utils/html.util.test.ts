import { describe, expect, it } from "vitest";
import { escapeHtmlMarkup } from "./html.util.js";

describe("escapeHtmlMarkup", () => {
    it("escapes the five markup characters", () => {
        expect(escapeHtmlMarkup(`<a href="x">'`)).toBe(
            "&lt;a href=&quot;x&quot;&gt;&#39;",
        );
        expect(escapeHtmlMarkup("Fish & chips")).toBe("Fish &amp; chips");
        expect(escapeHtmlMarkup("")).toBe("");
    });
});
