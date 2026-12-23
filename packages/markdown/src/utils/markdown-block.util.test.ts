import { describe, expect, it } from "vitest";
import {
    createDefinitionScanState,
    expandMarkdownTabs,
    findTomlFrontMatterEnd,
    findYamlFrontMatterEnd,
    readDefinition,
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

describe("readDefinition", () => {
    const read = (...lines: string[]) =>
        readDefinition(lines, 0, createDefinitionScanState());

    it("gives the address and the title as written", () => {
        expect(read("[a]: <b c>", '"d\\"e"')).toMatchObject({
            label: "a",
            url: "b c",
            isAngled: true,
            title: 'd\\"e',
            next: 2,
        });
    });

    it("reads no definition from a sentence or a footnote", () => {
        expect(read("[Note]: save your work")).toBeUndefined();
        expect(read("[^1]: a")).toBeUndefined();
    });
});
