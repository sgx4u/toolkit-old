<div align="center">
<h1 align="center">⚙️ How @sgx4u/markdown-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Reading a document](#reading)
- [Changing a document](#changing)
- [Writing Markdown](#writing)
- [Converting HTML](#converting)
- [Not a safety filter](#safety)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws an error of its own. An error from the `replace` function you give `replaceMarkdownLinks` is passed on. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="reading">📖 Reading a document</h2>

The functions follow CommonMark and what GitHub adds to it. Headings, sections, links, code blocks, tables and plain text come from one reading of the blocks, so they agree: code in a list or a quote is code, indented text that belongs to a list item is text, and YAML or TOML front matter is left out. A `#` inside a code block is not a heading, and a repeated heading gets the anchor GitHub gives it. `extractCodeBlocks` returns the fenced blocks outside quotes.

````ts
import {
    extractCodeBlocks,
    extractHeadings,
    splitFrontMatter,
} from "@sgx4u/markdown-toolkit";

extractHeadings("## Install\n\n## Install");
// [
//     { level: 2, text: "Install", anchor: "install" },
//     { level: 2, text: "Install", anchor: "install-1" },
// ]

extractCodeBlocks("```ts\nconst a = 1;\n```");
// [{ language: "ts", info: "", code: "const a = 1;" }]

splitFrontMatter("---\ntitle: Hi\n---\n# Hi\n");
// { frontMatter: "title: Hi\n", body: "# Hi\n", format: "yaml" }
````

`splitMarkdownSections` cuts a document at its headings, and the contents of the sections joined give the document back. `extractMarkdownTables` reads tables in the shape `formatMarkdownTable` takes. A bare address in the text is not read as a link.

```ts
import { extractMarkdownTables } from "@sgx4u/markdown-toolkit";

extractMarkdownTables("| name |\n| --- |\n| a |");
// [{ header: ["name"], rows: [["a"]], align: ["left"] }]
```

<br />

<h2 id="changing">🔧 Changing a document</h2>

`replaceMarkdownLinks` rewrites only the addresses, so code and every other character stay. `closePartialMarkdown` closes the marks and the code fence that a cut-off text leaves open, and drops a link address that is not finished. A mark in a path such as `src/**/*.ts` or `pages/_app.tsx`, in an address, a link definition, an HTML comment or a `pre` block stays text. It guesses: a literal mark with no partner near the end is closed too.

```ts
import { closePartialMarkdown } from "@sgx4u/markdown-toolkit";

closePartialMarkdown("Run `npm te");
// "Run `npm te`"
```

<br />

<h2 id="writing">✍️ Writing Markdown</h2>

`escapeMarkdown` is for text you did not write, such as a name that holds `*`. `formatMarkdownTable` escapes `|` for you and pads each column, so the source is easy to read. `formatCodeBlock` picks a fence longer than any in the code, so a file that holds its own fences stays in one block.

```ts
import { escapeMarkdown } from "@sgx4u/markdown-toolkit";

escapeMarkdown("2 * 3 * 4");
// "2 \\* 3 \\* 4"
```

<br />

<h2 id="converting">🔁 Converting HTML</h2>

`htmlToMarkdown` keeps headings, lists, links, images, quotes, code and tables, and leaves out scripts and styles. A cell that spans rows or columns leaves empty cells. A bare web or email address still links to itself, so it is written as `<https://example.com/a_b>` and not with escapes inside it. Some formatting cannot be written in Markdown: punctuation moves outside bold or italic beside a letter, a mark is left out where code or a link stands at that edge, and marks inside code are dropped. The function's own documentation lists what is lost. `ignoreTags` leaves out more, such as a menu.

```ts
import { htmlToMarkdown } from "@sgx4u/markdown-toolkit";

htmlToMarkdown({
    html: "<nav>Menu</nav><ul><li>One<ul><li>Two</li></ul></li></ul>",
    ignoreTags: ["nav"],
});
// "- One\n  - Two"
```

<br />

<h2 id="safety">🛡️ Not a safety filter</h2>

Nothing here renders Markdown, and neither `stripMarkdown` nor `htmlToMarkdown` makes text safe. If you put Markdown from someone else in a page, use a renderer and clean the HTML it makes, for example with `sanitizeHtml` of `@sgx4u/html-toolkit`.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/markdown-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. It depends on `@sgx4u/string-toolkit` and `@sgx4u/html-toolkit`, and only the functions used from them reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
