import { describe, expect, it } from "vitest";
import { closePartialMarkdown } from "./close-partial-markdown.js";

describe("closePartialMarkdown", () => {
    it.each([
        ["This is **bol", "This is **bol**"],
        ["This is __bol", "This is __bol__"],
        ["an *ita", "an *ita*"],
        ["an _ita", "an _ita_"],
        ["~~gone", "~~gone~~"],
        ["~~gone~", "~~gone~~"],
        ["**bold*", "**bold**"],
        ["***both", "***both***"],
        ["**a _b", "**a _b_**"],
        ["**bold ", "**bold** "],
        ["**bold\n", "**bold**\n"],
        ["**over\ntwo lines", "**over\ntwo lines**"],
        ["Run `npm te", "Run `npm te`"],
        ["``a ` b`", "``a ` b``"],
        ["``a ```", "``a ``` ``"],
        ["un**frig", "un**frig**"],
        ["**see `x", "**see `x`**"],
        ["`a **b", "`a **b`"],
        ["Hello **", "Hello "],
        ["Hello `", "Hello "],
        ["Hello **_", "Hello "],
        ["**", ""],
        ["- **ite", "- **ite**"],
        ["- [x] **do", "- [x] **do**"],
        ["1. a\n2. `b", "1. a\n2. `b`"],
        ["## The **pla", "## The **pla**"],
        ["> quote **x", "> quote **x**"],
        ["| a | **b", "| a | **b**"],
        ["See [the docs](https://exa", "See the docs"],
        ['See [the docs](https://e.com "Ti', "See the docs"],
        ["See [the docs](", "See the docs"],
        ["See [the doc", "See the doc"],
        ["See [the docs][re", "See the docs"],
        ["[**bo", "**bo**"],
        ["An ![image](https://exa", "An "],
        ["An ![ima", "An "],
        ["**![al", ""],
        ["**see https://a.com/x_y", "**see https://a.com/x_y**"],
    ])("closes %j", (partial, expected) => {
        expect(closePartialMarkdown(partial)).toBe(expected);
    });

    it.each([
        ["```js\nconst a", "```js\nconst a\n```"],
        ["```", "```\n```"],
        ["~~~~\na\n```\n", "~~~~\na\n```\n~~~~"],
        ["```\na\n``", "```\na\n```"],
        ["- item\n\n  ```sh\n  ls", "- item\n\n  ```sh\n  ls\n  ```"],
        ["- ```sh\n  ls", "- ```sh\n  ls\n  ```"],
        ["> ```\n> a", "> ```\n> a\n> ```"],
        ["```\na **b [c](d", "```\na **b [c](d\n```"],
    ])("closes the fence of %j", (partial, expected) => {
        expect(closePartialMarkdown(partial)).toBe(expected);
    });

    it.each([
        "",
        "**bold** and *italic*, ~~old~~, `code`",
        '[a](https://e.com/x_(y) "T") ![b](c.png) <https://a.com/_x>',
        "[a][r] and [b] and [x]: y",
        "snake_case, __init__ and 2 * 3, 2*3, 2**10",
        "Use *.ts and src/*/a files, about ~5 minutes",
        "```a``` text",
        "```\n**a\n```\n",
        "```\n```\ndone",
        "    **code",
        "text **a\n\n",
        "***",
        "* one\n* two",
        "a \\*literal",
        "`**` and `[x](`",
        "| `a|b` |\n",
        "list[0 and arr[",
        "a (*) and [_] b",
    ])("leaves %j as it is", (markdown) => {
        expect(closePartialMarkdown(markdown)).toBe(markdown);
    });

    it("never throws while a reply streams", () => {
        const reply =
            '# A\n\n- **b** `c` [d](https://e.com "f")\n\n```ts\nconst g = 1;\n```\n\n> *h* ![i](j.png)\n';

        for (let end = 0; end <= reply.length; end += 1) {
            expect(typeof closePartialMarkdown(reply.slice(0, end))).toBe(
                "string",
            );
        }
        expect(closePartialMarkdown(reply)).toBe(reply);
    });
});

describe("closePartialMarkdown indented code", () => {
    it("does not close backticks in finished indented code", () => {
        const text = "Intro:\n\n    ```\n\nDone.";
        expect(closePartialMarkdown(text)).toBe(text);
    });

    it("closes a fence indented in a list item", () => {
        expect(closePartialMarkdown("- a\n\n    ```\n    b")).toBe(
            "- a\n\n    ```\n    b\n    ```",
        );
    });
});

describe("closePartialMarkdown cut at a backslash", () => {
    it.each([
        ["**bold text\\", "**bold text**"],
        ["see **C:\\Users\\", "see **C:\\Users**"],
        ["*a \\", "*a* "],
        ["**https://a.com/x\\", "**https://a.com/x**"],
        ["**\\", ""],
        ["**a\\\\", "**a\\\\**"],
        ["**run `C:\\", "**run `C:\\`**"],
        ["C:\\Users\\", "C:\\Users\\"],
    ])("closes %j", (text, expected) => {
        expect(closePartialMarkdown(text)).toBe(expected);
    });
});

describe("closePartialMarkdown of paths and a byte order mark", () => {
    it.each([
        "Files in src/**/*.ts are checked.",
        "Run it on **/*.test.ts",
        "**Note:** see src/**/*.ts",
        "Look in src/*",
        "Skip **/node_modules/**",
        "Every file.* in a/b/*_test.go",
    ])("leaves %j as it is", (text) => {
        expect(closePartialMarkdown(text)).toBe(text);
    });

    it.each([
        ["**see src/**/*.ts", "**see src/**/*.ts**"],
        ["**docs/**", "**docs/**"],
        ["this and/**or", "this and/**or**"],
    ])("closes %j", (text, closed) => {
        expect(closePartialMarkdown(text)).toBe(closed);
    });

    it("reads past a byte order mark and keeps it", () => {
        expect(closePartialMarkdown("\uFEFF```js\na\n```")).toBe(
            "\uFEFF```js\na\n```",
        );
    });
});

describe("closePartialMarkdown of files, definitions and raw HTML", () => {
    it.each([
        "Open pages/_app.tsx",
        "See app/_layout.tsx",
        "Edit docs/_index.md",
        "Edit src/*Service.ts",
        "a/__init__.py",
        "Go to #_anchor or ?q=*a",
        "See https://x.io/a_(b)_c?d=*e now.",
        "Write to _a@x.io or <_a@x.io>",
        "See [1].\n\n[1]: /docs/_intro",
        '[a]: /x "see *this"\n[b]: <https://e.com/_y>',
        "> [a]: /x_",
        "<!-- TODO rename *args -->",
        "<!--\n\n**a `b\n",
        "<pre>\n*a\n</pre>",
        "<pre>\n*a\n\n_b",
        "- <!-- *a -->",
        "a <!-- *b --> c",
        'a <span title="*b">c</span>',
    ])("leaves %j as it is", (text) => {
        expect(closePartialMarkdown(text)).toBe(text);
    });

    it.each([
        ["<!-- *a -->\n**b", "<!-- *a -->\n**b**"],
        ["<pre>\n*a\n</pre>\n\n_b", "<pre>\n*a\n</pre>\n\n_b_"],
        ["[a]: /x\n**b", "[a]: /x\n**b**"],
        ["**a <!-- *b -->", "**a <!-- *b -->**"],
    ])("closes %j", (text, closed) => {
        expect(closePartialMarkdown(text)).toBe(closed);
    });
});

describe("closePartialMarkdown of indented code in lists and quotes", () => {
    it.each([
        "- item\n\n      code **x",
        "1. a\n\n          ```\n",
        "- a\n  - b\n\n        **x",
        ">     quoted code **x\n> y\n",
        ">     quoted code **x",
        "> a\n>\n>     **x",
        "-     code **x",
        "# A\n    **x",
    ])("leaves %j as it is", (text) => {
        expect(closePartialMarkdown(text)).toBe(text);
    });

    it.each([
        ["- item\n\n  text **x", "- item\n\n  text **x**"],
        ["- item\n\n    text **x", "- item\n\n    text **x**"],
        ["- a\n  - b\n\n    **x", "- a\n  - b\n\n    **x**"],
        ["- a\n\nb\n\n    ```", "- a\n\nb\n\n    ```"],
        [">     code\n> **y", ">     code\n> **y**"],
        ["> a\n>\n> **x", "> a\n>\n> **x**"],
    ])("closes %j", (text, closed) => {
        expect(closePartialMarkdown(text)).toBe(closed);
    });
});
