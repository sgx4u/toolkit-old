import { describe, expect, it } from "vitest";
import {
    expandMarkdownTabs,
    findTomlFrontMatterEnd,
    findYamlFrontMatterEnd,
} from "./markdown-block.util.js";

describe("markdown block", () => {
    it("expands tabs in the marker prefix", () => {
        expect(expandMarkdownTabs("\t# Title")).toBe("    # Title");
        expect(expandMarkdownTabs("plain")).toBe("plain");
    });

    it("finds YAML front matter by the extractHeadings rule", () => {
        expect(
            findYamlFrontMatterEnd(["---", "title: x", "# note", "---", "# A"]),
        ).toBe(4);
        expect(findYamlFrontMatterEnd(["---", "", "# A", "", "---"])).toBe(0);
        expect(findYamlFrontMatterEnd(["# A"])).toBe(0);
    });

    it("finds TOML front matter between two +++ lines", () => {
        expect(
            findTomlFrontMatterEnd(["+++", 'title = "x"', "+++", "# A"]),
        ).toBe(3);
        expect(findTomlFrontMatterEnd(["+++", "[params]", "+++"])).toBe(3);
        expect(findTomlFrontMatterEnd(["+++", "+++", "# A"])).toBe(2);
        expect(findTomlFrontMatterEnd(["+++", 'title = "x"', "# A"])).toBe(0);
        expect(findTomlFrontMatterEnd(["# A", "+++", "+++"])).toBe(0);
    });
});
