import { describe, expect, it } from "vitest";
import { parseCitations } from "./parse-citations.js";

const documents = [{ content: "a" }, { content: "b" }, { content: "c" }];
const read = (text: string) =>
    parseCitations({ text, documents }).map(({ numbers }) => numbers);

describe("parseCitations", () => {
    it("gives the place and documents of each marker", () => {
        expect(parseCitations({ text: "x [1, 3] y [9]", documents })).toEqual([
            {
                start: 2,
                end: 8,
                numbers: [1, 3],
                documents: [documents[0], documents[2]],
            },
            { start: 11, end: 14, numbers: [9], documents: [] },
        ]);
        expect(read("a[1][2] [0]")).toEqual([[1], [2], [0]]);
    });

    it("skips code, links and link definitions", () => {
        expect(
            read(
                "`a[1]` ``x ` [1]`` [1](u)\n[2]: https://x.test\n```js\nb[3]\n```\n[3]",
            ),
        ).toEqual([[3]]);
        expect(read("~~~\n[1]\n")).toEqual([]);
        expect(read("an ` alone [1]")).toEqual([[1]]);
    });

    it("finishes a hostile reply quickly", () => {
        const text = Array.from({ length: 2000 }, (_, index) =>
            "`".repeat((index % 500) + 1),
        ).join(" [1] ");
        const started = Date.now();
        read(text);
        read("[1,".repeat(100_000));
        expect(Date.now() - started).toBeLessThan(5000);
    });
});

describe("parseCitations with Windows line endings", () => {
    it.each([
        "~~~\r\n[1]\r\n~~~\r\nHot [1].",
        "Hot [1].\r\n~~~js\r\n[1]\r\n",
        "```\r\n[1]\r\n\r\nHot [1].\r\n```\r\nHot [1].",
    ])("skips fenced code in %j", (text) => {
        expect(
            parseCitations({ text, documents: [{ content: "a" }] }),
        ).toHaveLength(1);
    });
});

describe("parseCitations with stray backticks", () => {
    it("does not take two in different paragraphs as one code span", () => {
        const text = "A ` mark [1].\n\nAnother [1] ` mark.";
        expect(
            parseCitations({ text, documents: [{ content: "a" }] }).map(
                ({ start }) => start,
            ),
        ).toEqual([9, text.lastIndexOf("[1]")]);
    });
});
