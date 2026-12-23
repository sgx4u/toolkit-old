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
});
