import { describe, expect, it } from "vitest";
import { listAnchors } from "./list-anchors.js";

describe("listAnchors", () => {
    it("lists HTML ids and the anchors of headings, with a number for a repeated one", () => {
        const page = [
            '<h2 id="goal">Goal</h2> <a name="old"></a>',
            "# Hello, World! ##",
            "## `codemap check` and [notes](./x.md)",
            "## Goal",
            "## Goal",
            "## Café_bar 🎯 — end",
            "```md",
            "# Quoted",
            '<h2 id="quoted">',
            "```",
            "#NotAHeading",
        ].join("\n");

        expect([...listAnchors(page)]).toEqual([
            "goal",
            "old",
            "hello-world",
            "codemap-check-and-notes",
            "goal-1",
            "café_bar---end",
        ]);
    });

    it("skips a heading or an id inside an HTML comment", () => {
        expect([
            ...listAnchors('<!--\n# Hidden\n<a id="gone"></a>\n-->\n# Shown'),
        ]).toEqual(["shown"]);
    });

    it("leaves HTML tags out of the anchor", () => {
        expect([...listAnchors("# A <b>bold</b> &lt;i&gt; word")]).toEqual([
            "a-bold-i-word",
        ]);
    });

    it("decodes HTML entities before it makes the anchor", () => {
        expect([
            ...listAnchors(
                "# A &amp; B &lt;c&gt; &quot;d&quot; it&#39;s &amp;lt;",
            ),
        ]).toEqual(["a--b-c-d-its-lt"]);
    });

    it("keeps what a code span holds, as GitHub does", () => {
        expect([
            ...listAnchors(
                [
                    "## The `Array<T>` type",
                    "## The `<Card>` <sub>part</sub>",
                    "## A [`Map<K, V>`](./map.md) of `&lt;` and ``a ` <b>``",
                ].join("\n"),
            ),
        ]).toEqual([
            "the-arrayt-type",
            "the-card-part",
            "a-mapk-v-of-lt-and-a--b",
        ]);
    });

    it.each([
        ["Setup\n-----", ["setup"]],
        ["Big Title\n===", ["big-title"]],
        ["Two\nlines\n---", ["twolines"]],
        ["`codemap`\n---", ["codemap"]],
        [
            "> ## Quoted\n> Under\n> ---\n> > # Deep",
            ["quoted", "under", "deep"],
        ],
        ["- ## Item\n1. ## Numbered", ["item", "numbered"]],
        ["- text\n\n  ## Inside\n  Also\n  ---", ["inside", "also"]],
        ["- a\n  - ## Nested", ["nested"]],
        ["## _Goal_\n## __bold__ and ___both___", ["goal", "bold-and-both"]],
        ["## a_b, snake_case_ and _x_y", ["a_b-snake_case_-and-_x_y"]],
        ["## `__init__` _and `a_b`_", ["__init__-and-a_b"]],
    ])("reads the headings of %j", (page, anchors) => {
        expect([...listAnchors(page)]).toEqual(anchors);
    });

    it.each([
        "Text\n\n---",
        "- item\n---",
        "> quote\n---",
        "| a |\n---",
        "<br />\n---",
        "```\nx\n```\n---",
        "    code\n---",
        "***\n---",
        "---\nid: x\n---",
    ])("sees no heading in %j", (page) => {
        expect([...listAnchors(page)]).toEqual([]);
    });
});
