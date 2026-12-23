import { describe, expect, it } from "vitest";
import { htmlToMarkdown } from "./html-to-markdown.js";

describe("htmlToMarkdown", () => {
    it.each([
        ["", ""],
        ["<h1>Hi</h1><p>A <b>bold</b> move.</p>", "# Hi\n\nA **bold** move."],
        ["<h3>A <em>b</em><br>c</h3><h2> </h2>", "### A *b* c"],
        ["<h2>Learn C #</h2>", "## Learn C \\#"],
        ["<p> a \n <span> b </span> c </p>", "a b c"],
        ["<p>a <b><strong>b </strong></b><del>c</del></p>", "a **b** ~~c~~"],
        ["<p>a<b> </b>b<i></i></p>", "a b"],
        [
            "<p><b>a</b><strong>b</strong> <s>c</s><del>d</del></p>",
            "**ab** ~~cd~~",
        ],
        ["<p><code>x = `1`</code> <kbd></kbd></p>", "`` x = `1` ``"],
        ["a<br>b<br><br>c<br>", "a\\\nb\n\nc"],
        ["<p>a</p><hr><p>b</p>", "a\n\n---\n\nb"],
        ["<div><p>a</p>tail</div>", "a\n\ntail"],
        ["<b><p>a</p><p>b</p></b>", "a\n\nb"],
        ["<custom-x>a <u>b</u></custom-x>", "a b"],
        [
            '<pre><code class="language-ts">let a;\n  b\n</code></pre>',
            "```ts\nlet a;\n  b\n```",
        ],
        ["<pre>```\nx<br>y</pre><pre> </pre>", "````\n```\nx\ny\n````"],
        [
            "<blockquote><p>a</p><p>b</p></blockquote><blockquote></blockquote>",
            "> a\n>\n> b",
        ],
        ["<ul><li>One<ul><li>Two</li></ul></li></ul>", "- One\n  - Two"],
        ["<ol start=9><li>a<li>b<p>c</p></ol>", "9. a\n10. b\n\n    c"],
        ["<ol start=x><li>a</ol>", "1. a"],
        ["<ul><li>a</li><ol><li>b</ol></ul>", "- a\n  1. b"],
        ["<ul>loose<li></li></ul><ul></ul>", "- loose\n- "],
        [
            '<ul><li><input type="checkbox" checked> a<li><p><input type=checkbox> b</p></ul>',
            "- [x] a\n- [ ] b",
        ],
        [
            '<table><caption>T</caption><thead><tr><th align="right">a</th><th style="text-align: center">b</th></tr></thead><tbody><tr><td>x|y</td><td><p>1</p><br><p>2</p></td></tr><tr><td>z</td></tr></tbody></table>',
            "T\n\n| a | b |\n| --: | :-: |\n| x\\|y | 1<br>2 |\n| z |",
        ],
        [
            "<table><tr><td colspan=2>a<tr><td>b<td><table><tr><td>c</table></table>",
            "| a |  |\n| --- | --- |\n| b | c |",
        ],
        ["<table><tr><td></table>", ""],
        [
            '<a href="/a" title="A &quot;b&quot;">this</a>',
            '[this](/a "A \\"b\\"")',
        ],
        ["<p>Hi!<a href=/x>there</a></p>", "Hi\\![there](/x)"],
        ["<p>a<a href=/x> b </a>c</p>", "a [b](/x) c"],
        ['<a href="/x"><div>card</div></a>', "[card](/x)"],
        ["<a href='/a b_(c)'>x</a>", "[x](/a%20b_(c))"],
        ["<a href='/a)'>x</a>", "[x](/a%29)"],
        ["<a href=/x></a><a name=y>z</a>", "z"],
        ['<a href="javascript:alert(1)">x</a>', "x"],
        ['<a href=" JAVA&#9;SCRIPT:alert(1)">x</a>', "x"],
        ['<a href="vbscript:x">x</a><a href="data:text/html,y">y</a>', "xy"],
        ['<img src="i.png" alt="Logo">', "![Logo](i.png)"],
        ['<img src="data:image/png;base64,AA" alt="d"><img alt="n">', "dn"],
        [
            "<script>x</script><style>y</style><!--z--><svg>s</svg><title>t</title>ok",
            "ok",
        ],
        [
            "<p>snake_case, 2 * 3, (a) and # 1</p>",
            "snake_case, 2 * 3, (a) and # 1",
        ],
        [
            "<p>*a* _b_ [c] `d` ~~e~~</p>",
            "\\*a\\* \\_b\\_ \\[c\\] \\`d\\` \\~\\~e\\~\\~",
        ],
        [
            "<p>&lt;b&gt; &amp;amp; a &lt; b C:\\dir \\*</p>",
            "\\<b> \\&amp; a < b C:\\dir \\\\\\*",
        ],
        [
            "<p># not</p><p>- no</p><p>1. no</p><p>&gt; no</p><p>---</p>",
            "\\# not\n\n\\- no\n\n1\\. no\n\n\\> no\n\n\\---",
        ],
    ])("converts %j", (html, expected) => {
        expect(htmlToMarkdown(html)).toBe(expected);
    });

    it("resolves addresses against baseUrl", () => {
        const html = '<a href="docs">d</a><a href="http://[">bad</a>';

        expect(
            htmlToMarkdown({ html, baseUrl: "https://example.com/a/" }),
        ).toBe("[d](https://example.com/a/docs)[bad](http://[)");
    });

    it("keeps addresses when baseUrl is not an address", () => {
        expect(
            htmlToMarkdown({ html: "<a href=/x>x</a>", baseUrl: "nope" }),
        ).toBe("[x](/x)");
    });

    it("leaves out images and listed elements, from frozen input", () => {
        const input = Object.freeze({
            html: "<nav>menu</nav><p>a<img src=i.png alt=b><FOOTER>f</FOOTER></p><ul><nav>n</nav><li>c</ul>",
            includeImages: false,
            ignoreTags: Object.freeze(["NAV", "footer"]),
        });

        expect(htmlToMarkdown(input)).toBe("a\n\n- c");
    });

    it("works with the documented calls", () => {
        expect(
            htmlToMarkdown({
                html: '<a href="/docs">Docs</a>',
                baseUrl: "https://example.com",
            }),
        ).toBe("[Docs](https://example.com/docs)");
    });

    it("stops indenting past 20 levels", () => {
        const output = htmlToMarkdown(
            `${"<ul><li>a".repeat(40)}${"<blockquote>".repeat(40)}b`,
        );

        expect(output.length).toBeLessThan(2000);
    });
});

describe("htmlToMarkdown line breaks and GitHub code", () => {
    it("writes br in a table cell as br", () => {
        const html =
            "<table><tr><th>a</th></tr><tr><td><br>x <br> y<br/>z<br></td></tr></table>";

        expect(htmlToMarkdown(html)).toBe("| a |\n| --- |\n| x<br>y<br>z |");
    });

    it.each([
        ["highlight-source-ts", "ts"],
        ["highlight-source-shell", "shell"],
        ["highlight-text-html-basic", "html"],
        ["highlight-source-c++", "c++"],
    ])("reads the language of %s", (scope, language) => {
        const html = `<div class="highlight ${scope} notranslate"><pre>a</pre></div>`;

        expect(htmlToMarkdown(html)).toBe(`\`\`\`${language}\na\n\`\`\``);
    });

    it("does not carry the language past its wrapper", () => {
        const html =
            '<div class="highlight-source-ts"><pre>a</pre></div><pre>b</pre>';

        expect(htmlToMarkdown(html)).toBe("```ts\na\n```\n\n```\nb\n```");
    });
});

describe("htmlToMarkdown tables and marks", () => {
    it("leaves a cell empty under a rowspan", () => {
        const html =
            "<table><tr><th>Name</th><th>Year</th><th>Win</th></tr>" +
            "<tr><td rowspan=2>Ann</td><td>2020</td><td rowspan=2>no</td></tr>" +
            "<tr><td>2021</td></tr></table>";
        expect(htmlToMarkdown(html)).toBe(
            "| Name | Year | Win |\n| --- | --- | --- |\n| Ann | 2020 | no |\n|  | 2021 |  |",
        );
    });

    it.each([
        ["<p><strong>Note:</strong>text</p>", "**Note**:text"],
        ["<p><strong>100%</strong>sure</p>", "**100**%sure"],
        ["<p>ab<strong>.cd</strong></p>", "ab.**cd**"],
        ["<p><i>a</i><i>b</i></p>", "*ab*"],
        ["<p><b>a</b><span><b>b</b></span></p>", "**ab**"],
        ["<p><b><i>Note:</i></b>text</p>", "***Note***:text"],
        ["<p><span><b>Name:</b></span><span>Ada</span></p>", "**Name**:Ada"],
        ["<p><i>x y</i><b>[</b></p>", "*x y*\\["],
        ["<p><b>(see)</b> below</p>", "**(see)** below"],
        ["<p><b><a href=/u>a</a></b>s</p>", "[**a**](/u)s"],
        ["<p>~<s>a</s></p>", "\\~~~a~~"],
    ])("writes marks that Markdown reads in %j", (html, markdown) => {
        expect(htmlToMarkdown(html)).toBe(markdown);
    });

    it("sets a nested list that does not start at 1 apart", () => {
        expect(
            htmlToMarkdown("<ol><li>a<ol start=5><li>b</li></ol></li></ol>"),
        ).toBe("1. a\n\n   5. b");
    });
});

describe("htmlToMarkdown of a large page", () => {
    it.each([
        ["blocks in one element", `<div>${"<p>a</p>".repeat(150_000)}</div>`],
        ["lines in one paragraph", `<p>${"a<br><br>".repeat(150_000)}</p>`],
        [
            "paragraphs in a caption",
            `<table><caption>${"<p>a</p>".repeat(150_000)}</caption></table>`,
        ],
    ])(
        "converts 150,000 %s",
        (_, html) => {
            expect(htmlToMarkdown(html).split("\n\n")).toHaveLength(150_000);
        },
        30_000,
    );
});

describe("htmlToMarkdown against what Markdown would read", () => {
    it.each([
        // A character reference in an address or a title is not decoded.
        [
            '<a href="javascript&amp;colon;x">x</a>',
            "[x](javascript&amp;colon;x)",
        ],
        ['<a href="java&amp;Tab;script:x">x</a>', "[x](java&amp;Tab;script:x)"],
        ['<img src="data&amp;colon;x" alt="d">', "![d](data&amp;colon;x)"],
        ['<a href="/u" title="&amp;copy;">x</a>', '[x](/u "\\&copy;")'],
        ["<a href='/a`b'>x</a>", "[x](/a%60b)"],
        // Text at the start of a line.
        ["<p>\n * Required field</p>", "\\* Required field"],
        ["<ul><li>--</li></ul>", "- \\--"],
        ["<p>Total<br>--</p>", "Total\\\n\\--"],
        ["<p>a|b<br>|-|-|</p>", "a|b\\\n\\|-|-|"],
        ["<p>a<br>:--</p>", "a\\\n\\:--"],
        // Neighbouring code, and code that a dropped mark leaves side by side.
        ["<p><kbd>Ctrl</kbd><kbd>C</kbd></p>", "`CtrlC`"],
        ["<p><code>a</code><b><code>b</code></b>c</p>", "`ab`c"],
        ["<p><code>a`</code><b><code>b</code></b>c</p>", "`` a` ``<!---->`b`c"],
        ["<p><code>! </code>a</p>", "`!` a"],
        ['<code><a href="/f">f()</a></code>', "[`f()`](/f)"],
        // A mark around a paragraph break.
        ["<b>Title<br><br>Body</b>", "**Title**\n\n**Body**"],
        [
            '<a href="/u"><em>one<br><br>two</em></a>',
            "[*one*](/u)\n\n[*two*](/u)",
        ],
        ["<p><b>a<br></b>b</p>", "**a**\\\nb"],
        ["<p>a<del>c<br></del>b</p>", "a~~c~~\\\nb"],
        ["<p><b>!<br>(</b>word</p>", "**!**\\\n(word"],
        ["<p>a<b>\\b</b></p>", "a\\\\**b**"],
        // Marks and literal signs beside each other.
        ["<p><em> * a</em></p>", "*\\* a*"],
        ["<p>~5 to <del>~10</del></p>", "\\~5 to ~~\\~10~~"],
        ["<p><del><em>a</em></del>b</p>", "*a*b"],
        // Blocks beside each other.
        ["<ul><li><hr></li></ul>", "- ***"],
        ["<ul><li>a<ul><li></li></ul></li></ul>", "- a\n\n  - "],
        ["<ul><li>a</li></ul><ul><li>b</li></ul>", "- a\n\n+ b"],
        ["<ol><li>a</li></ol><ol start=3><li>b</li></ol>", "1. a\n\n3) b"],
        // Bare addresses stay as they are and link to themselves.
        [
            "<p>See https://github.com/a/b/blob/main/__init__.py now</p>",
            "See <https://github.com/a/b/blob/main/__init__.py> now",
        ],
        [
            "<p>https://en.wikipedia.org/wiki/_Test_</p>",
            "<https://en.wikipedia.org/wiki/_Test_>",
        ],
        ["<p>https://x.io/?ids[]=1</p>", "<https://x.io/?ids[]=1>"],
        ["<p>(http://x.io/a_(b)).</p>", "(<http://x.io/a_(b)>)."],
        ["<p>www.x.io/_b</p>", "[www.x.io/\\_b](http://www.x.io/_b)"],
        [
            "<p>www.x.io/~a~&amp;copy;</p>",
            "[www.x.io/\\~a\\~&copy](http://www.x.io/~a~&copy);",
        ],
        ["<p>See www.x.io/a.</p>", "See www.x.io/a."],
        ["<p>_a@x.io</p>", "<_a@x.io>"],
        ["<p>*a_b@x.co.uk*</p>", "\\*<a_b@x.co.uk>\\*"],
        ["<p>pkg@1.2.3 and a@b</p>", "pkg@1.2.3 and a@b"],
        ['<a href="/u">https://x.io/_a</a>', "[https://x.io/\\_a](/u)"],
        // Code that ends in a backslash keeps its closing backtick.
        ["<p><b><code>C:\\</code></b>drive</p>", "`C:\\`drive"],
        ["<p><em><code>\\n\\</code></em>a</p>", "`\\n\\`a"],
        [
            "<p><code>a\\</code><b><code>x`y</code></b>z</p>",
            "`a\\`<!---->``x`y``z",
        ],
        // Three markers in a row would be a rule.
        [
            "<ul><li><ul><li><ul><li></li><li>x</li></ul></li></ul></li></ul>",
            "-\n  - - \n    - x",
        ],
        [
            "<ul><li>a</li></ul><ul><li><ul><li><ul><li></li></ul></li></ul></li></ul>",
            "- a\n\n+\n  - - ",
        ],
        // A label cannot start a link definition.
        ['<a href="/u"><code>a]:</code></a>', "[a\\]:](/u)"],
        ['<a href="/u"><code>a]</code>: b</a>', "[a\\]: b](/u)"],
        // A dropped mark does not join a character reference.
        ["<b>&amp;</b>copy;", "&<!---->copy;"],
        ["<b>&amp;co</b>py;", "**&co**py;"],
    ])("converts %j", (html, markdown) => {
        expect(htmlToMarkdown(html)).toBe(markdown);
    });

    it("keeps at most 100 columns in every row", () => {
        const row = `<tr>${"<td>a</td>".repeat(150)}</tr>`;
        const lines = htmlToMarkdown(`<table>${row}${row}</table>`).split("\n");

        expect(lines.map((line) => line.split("|").length - 2)).toEqual([
            100, 100, 100,
        ]);
    });

    it("converts long runs of marks in linear time", () => {
        const stars = "*".repeat(100_000);
        const started = performance.now();
        htmlToMarkdown(`<b><code>${stars}x</code></b>y`);
        htmlToMarkdown(`<b><a href="/${stars}">x</a> x</b>y`);
        htmlToMarkdown(`<p>${"-".repeat(100_000)}x</p>`);
        htmlToMarkdown(`<b>${"\\".repeat(100_000)}</b>y`);

        expect(performance.now() - started).toBeLessThan(2000);
    });
});
