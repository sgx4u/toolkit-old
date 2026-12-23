import { describe, expect, it } from "vitest";
import { readMarkdownBlocks } from "./markdown-blocks.util.js";

/** Each block as its kind, its quote depth and its text. */
function read(markdown: string): [string, number, string][] {
    return readMarkdownBlocks(markdown).blocks.map((block) => [
        block.kind,
        block.quoteDepth,
        block.kind === "table"
            ? block.header.map(({ text }) => text).join("|")
            : block.segments.map(({ text }) => text).join("\n"),
    ]);
}

describe("readMarkdownBlocks", () => {
    it("reads into quotes and list items", () => {
        expect(read("> - # a\n>\n>   b\nc\n\nd")).toEqual([
            ["heading", 1, "a"],
            ["paragraph", 1, "b\nc"],
            ["paragraph", 0, "d"],
        ]);
    });

    it("measures indented code from the item's content", () => {
        expect(read("- a\n\n    b\n\n      c")).toEqual([
            ["paragraph", 0, "a"],
            ["paragraph", 0, "b"],
            ["indented", 0, "c"],
        ]);
    });

    it("leaves out front matter and link definitions", () => {
        const found = readMarkdownBlocks("+++\n# a\n+++\n> [b]: /c\n");
        expect(found.definitions).toMatchObject([
            { label: "b", start: { row: 3, column: 7 } },
        ]);
        expect(found.blocks).toMatchObject([{ segments: [] }]);
    });

    it("reads a table under a line of text", () => {
        expect(read("a\nb | c\n--|--\n")).toEqual([
            ["paragraph", 0, "a"],
            ["table", 0, "b|c"],
        ]);
    });

    it("reads quotes nested past the limit as text", () => {
        expect(read(`${"> ".repeat(60)}a`)).toEqual([
            ["paragraph", 50, `${"> ".repeat(10)}a`],
        ]);
    });
});
