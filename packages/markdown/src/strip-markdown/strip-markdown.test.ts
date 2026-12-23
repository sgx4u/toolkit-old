import { describe, expect, it } from "vitest";
import { extractHeadings } from "../extract-headings/extract-headings.js";
import { extractMarkdownLinks } from "../extract-markdown-links/extract-markdown-links.js";
import { htmlToMarkdown } from "../html-to-markdown/html-to-markdown.js";
import { stripMarkdown } from "./strip-markdown.js";

describe("stripMarkdown", () => {
    it("keeps preview text and drops markers", () => {
        expect(stripMarkdown("# Hello **world**")).toBe("Hello world");
        expect(stripMarkdown("[Ada](https://example.com)")).toBe("Ada");
        expect(stripMarkdown("![cat](cat.png)")).toBe("cat");
        expect(stripMarkdown("`code`")).toBe("code");
        expect(stripMarkdown("> quote")).toBe("quote");
        expect(stripMarkdown("- item")).toBe("item");
        expect(stripMarkdown("snake_case and 2 * 3 * 4")).toBe(
            "snake_case and 2 * 3 * 4",
        );
        expect(stripMarkdown("")).toBe("");
        expect(stripMarkdown("Hello\n=====")).toBe("Hello");
        expect(stripMarkdown("```\ncode\n```")).toBe("code");
        expect(stripMarkdown("*em* and _em_")).toBe("em and em");
        expect(stripMarkdown("__bold__")).toBe("bold");
        expect(stripMarkdown("1. first")).toBe("first");
    });

    it.each([
        ["**a *b* c**", "a b c"],
        ["***x***", "x"],
        ["*a **b** c*", "a b c"],
        ["*a\nb*", "a\nb"],
        ["foo*bar*baz a_b_c", "foobarbaz a_b_c"],
        ["* a * and ** b **", "a * and ** b **"],
        ["**a*", "*a"],
        ["~~gone~~ ~one~ ~~~", "gone one ~~~"],
        ['"*x*"', '"x"'],
        ["😀*x*😀", "😀x😀"],
        ["\\*not\\* \\[x] \\a", "*not* [x] \\a"],
        ["`` a`b `` `c", "a`b `c"],
        ["`[a](b)` `*x*`", "[a](b) *x*"],
    ])("reads the inline text %j", (markdown, text) => {
        expect(stripMarkdown(markdown)).toBe(text);
    });

    it.each([
        ["[a](http://x.com/a_(b))", "a"],
        ['[a **b** c](u "t(x)")', "a b c"],
        ["[a](<u v>) ![alt *x*](u)", "a alt x"],
        ["[![logo](a.png)](b) end", "logo end"],
        ["*a [b*](u)", "*a b*"],
        ["[[x]](y) [a](b", "[x] [a](b"],
        ["[t][r] [r] [R][] [q]\n\n[r]: http://x", "t r R [q]"],
        [
            "<https://a.b/c_d_e> <me@x.co> <b>hi</b>",
            "https://a.b/c_d_e me@x.co <b>hi</b>",
        ],
    ])("reads the links of %j", (markdown, text) => {
        expect(stripMarkdown(markdown)).toBe(text);
    });

    it.each([
        ["- [x] done\n- [ ] todo\n  - nested *a*", "done\ntodo\nnested a"],
        ["> > q\n> - i", "q\ni"],
        ["# T #\n## U", "T\nU"],
        ["a\n---\nb", "a\nb"],
        ["note\n\n[^1]: Foot *n*", "note\n\nFoot n"],
        [
            "```js\na = `b` * c\n```\n| a |\n|---|\n| c \\| `d` |\nx",
            "a = `b` * c\na\nc | d\nx",
        ],
        ["  ~~~\n  code\n    more", "code\n  more"],
        ["```a`b```", "a`b"],
    ])("reads the blocks of %j", (markdown, text) => {
        expect(stripMarkdown(markdown)).toBe(text);
    });

    it.each([
        "*a ".repeat(30_000),
        "[".repeat(100_000),
        "[a](".repeat(25_000),
        `${"[".repeat(25_000)}a${"](u)".repeat(25_000)}`,
        "`a``".repeat(25_000),
        "_a*b".repeat(25_000),
        "> ".repeat(50_000),
        `a|b\n${"\t".repeat(100_000)}x-`,
        `a|b\n-${"\t".repeat(100_000)}x`,
        `[a](${"(\\)".repeat(30_000)}`,
    ])("finishes hostile input quickly", (markdown) => {
        const started = Date.now();
        stripMarkdown(markdown);
        expect(Date.now() - started).toBeLessThan(3000);
    });

    it("drops rules and table separators", () => {
        expect(stripMarkdown("a\n\n---\n\nb")).toBe("a\n\nb");
        expect(stripMarkdown("| a | b |\n| --- | --- |\n| c | d |")).toBe(
            "a b\nc d",
        );
    });

    it("finishes a long input quickly", () => {
        const started = Date.now();
        expect(stripMarkdown(`**${"a".repeat(100_000)}**`).length).toBe(
            100_000,
        );
        expect(Date.now() - started).toBeLessThan(3000);
    });
});

describe("stripMarkdown front matter", () => {
    it.each([
        "---\ntitle: Hello\n---\n# A",
        "\uFEFF---\r\ntitle: Hello\r\n---\r\n# A",
        '+++\ntitle = "Hello"\n+++\n# A',
    ])("leaves it out of %j", (markdown) => {
        expect(stripMarkdown(markdown)).toBe("A");
    });

    it("keeps the text of a slide that starts with a rule", () => {
        expect(stripMarkdown("---\n\n# A\n\n---")).toBe("A");
    });

    it("reads three backticks with code after them as code, not a fence", () => {
        expect(stripMarkdown("```a``` **b**")).toBe("a b");
    });
});

describe("stripMarkdown blocks", () => {
    it.each([
        ["1. ```sh\n   npm i\n   ```\n\nDone.\n", "npm i\n\nDone."],
        ["- ```sh\n  npm i\n  ```\n\n**a**", "npm i\n\na"],
        ["> ```js\n> const a = **b**;\n> ```", "const a = **b**;"],
        ["a\n\n    const b = **c**;", "a\n\nconst b = **c**;"],
        [
            "[Note]: Remember to save your work.",
            "[Note]: Remember to save your work.",
        ],
        ["[INFO]: server started", "[INFO]: server started"],
        ["```\n[r]: /x\n```\n\n[r]", "[r]: /x\n\n[r]"],
        ["<!-- [m](/m) -->", "<!-- [m](/m) -->"],
        ["a <!-- [m](/m) --> b", "a <!-- [m](/m) --> b"],
        ["[^1]: One\n[^2]: *Two*", "One\nTwo"],
    ])("reads the blocks of %j", (markdown, text) => {
        expect(stripMarkdown(markdown)).toBe(text);
    });
});

describe("stripMarkdown with any link target", () => {
    it.each([
        '[a](/x "The \\"best\\" one")',
        "[a](/x 'it\\'s')",
        "[a](/x (one \\) two))",
        "[a](/w/f_(a_(b)))",
        '[a](</b c> "t")',
    ])("leaves the label of %j", (markdown) => {
        expect(stripMarkdown(markdown)).toBe("a");
        expect(extractMarkdownLinks(markdown)).toHaveLength(1);
    });

    it("gives the same anchor with an escaped quote in a title", () => {
        const [heading] = extractHeadings(
            '## The [guide](/g "the \\"new\\" one")',
        );

        expect(heading?.anchor).toBe("the-guide");
    });

    it("reads a link inside brackets that are no link", () => {
        expect(stripMarkdown("[[a](/x) b](y")).toBe("[a b](y");
        expect(stripMarkdown('[[a](/x "t") z](b "')).toBe('[a z](b "');
    });

    it("drops the backslash of a hard line break", () => {
        expect(stripMarkdown("a\\\nb")).toBe("a\nb");
        expect(stripMarkdown("a\\\\\nb")).toBe("a\\\nb");
        expect(stripMarkdown("a\\")).toBe("a\\");
    });
});

describe("stripMarkdown of converted HTML", () => {
    it.each([
        ["<h1>Title</h1><p>One<br>two</p>", "Title\n\nOne\ntwo"],
        ['<p><a href="/x" title=\'The "best" one\'>link</a></p>', "link"],
        ['<p><a href="/w/f_(a_(b))">wiki</a></p>', "wiki"],
        [
            "<p><b>Note:</b>text and <em>more</em> <s>gone</s></p>",
            "Note:text and more gone",
        ],
        [
            "<p>2 * 3, snake_case, [1] and a\\b</p>",
            "2 * 3, snake_case, [1] and a\\b",
        ],
        [
            "<p># not a heading<br>1. not a list</p>",
            "# not a heading\n1. not a list",
        ],
        ["<ul><li>One<ul><li>Two</li></ul></li></ul>", "One\nTwo"],
        ["<blockquote><p>Quoted</p></blockquote>", "Quoted"],
        ["<pre><code>a = `1`;</code></pre>", "a = `1`;"],
        ["<p>Run <code>a | b</code></p>", "Run a | b"],
        [
            "<table><tr><th>n</th><th>v</th></tr><tr><td>a|b</td><td>2</td></tr></table>",
            "n v\na|b 2",
        ],
        ['<p><img src="/i.png" alt="A cat"></p>', "A cat"],
    ])("gives the text of %j", (html, expected) => {
        expect(stripMarkdown(htmlToMarkdown(html))).toBe(expected);
    });
});
