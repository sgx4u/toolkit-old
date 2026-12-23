import { describe, expect, it } from "vitest";
import { maskCode } from "./mask-code.util.js";

describe("maskCode", () => {
    it("blanks fences, spans and their emoji, at the same length and lines", () => {
        const text =
            "a `x 🟠` b\n```md\n[l](x)\n````\nc\n   ~~~\n```\n   ~~~\r\nd ``a ` b`` e\n";
        const masked = maskCode(text);
        expect(masked).toHaveLength(text.length);
        expect(masked.replaceAll(/ +/gu, " ")).toBe(
            "a b\n \n \n \nc\n \n \n \r\nd e\n",
        );
    });

    /** The lines of the masked text that still show something. */
    const shown = (text: string): string[] =>
        maskCode(text)
            .split("\n")
            .filter((line) => line.trim() !== "");

    it("does not take a backtick fence with a backtick in its info string", () => {
        // The line is a paragraph with a code span; the page goes on.
        expect(shown("```js``` see [a](gone.md)\n\n[b](b.md)\n")).toEqual([
            "         see [a](gone.md)",
            "[b](b.md)",
        ]);
        expect(shown("```js``` x\n[a](a.md)\n")).toEqual([
            "         x",
            "[a](a.md)",
        ]);
    });

    it("takes a tilde fence with a backtick in its info string", () => {
        expect(shown("~~~ a`b\nx\n~~~\ny")).toEqual(["y"]);
    });

    it("closes a fence only with its own character, long enough, and nothing after", () => {
        expect(shown("````\n```\n~~~~\n```` x\n   ````  \nz")).toEqual(["z"]);
        expect(shown("~~~\n```\n~~~\nz")).toEqual(["z"]);
    });

    it("keeps a lone backtick, and a span never crosses a blank line", () => {
        expect(maskCode("a ` b\n\nc ` d")).toBe("a ` b\n\nc ` d");
        expect(maskCode("a `b\nc` d")).toBe("a   \n   d");
    });

    it("blanks to the end when a fence is never closed", () => {
        expect(maskCode("```\na\n").trim()).toBe("");
    });

    it("blanks an indented block after a blank line or a heading", () => {
        expect(shown("a\n\n    [x](x.md)\n\n\t[y](y.md)\nb")).toEqual([
            "a",
            "b",
        ]);
        expect(shown("## H\n    [x](x.md)")).toEqual(["## H"]);
    });

    it("keeps indented text of a paragraph, a list item or a footnote", () => {
        for (const text of [
            "a\n    [x](x.md)",
            "- a\n\n    [x](x.md)",
            "1. a\n\n    - b\n\n        [x](x.md)",
            "[^1]: a\n\n    [x](x.md)",
        ]) {
            expect(maskCode(text)).toBe(text);
        }
        expect(shown("- a\n\nb\n\n    [x](x.md)")).toEqual(["- a", "b"]);
    });
});
