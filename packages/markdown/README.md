<div align="center">
<h1 align="center">⚙️ @sgx4u/markdown-toolkit ⚙️</h1>

<h3 align="center">Reads headings, sections, links, tables, code blocks and front matter from Markdown, changes its links, strips it to plain text, closes a cut-off reply, writes code blocks, tables and escaped text, and converts HTML to Markdown.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/markdown-toolkit` is 13 functions for Markdown text: read its headings, sections, links, tables, code blocks and front matter, change its links, turn it into plain text, close what a cut-off reply leaves open, write code blocks, tables and escaped text, and convert HTML to Markdown. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends on [`@sgx4u/string-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/string#readme), which splits lines and measures text, and on [`@sgx4u/html-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/html#readme), which decodes character references and parses HTML.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/markdown-toolkit       # pnpm
npm install @sgx4u/markdown-toolkit    # npm
yarn add @sgx4u/markdown-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    closePartialMarkdown,
    extractHeadings,
    extractMarkdownLinks,
    formatMarkdownTable,
    htmlToMarkdown,
    replaceMarkdownLinks,
    stripMarkdown,
} from "@sgx4u/markdown-toolkit";

stripMarkdown("**Hello** [world](https://example.com)");
// "Hello world"

extractHeadings("# Set up\n\n## Install");
// [
//     { level: 1, text: "Set up", anchor: "set-up" },
//     { level: 2, text: "Install", anchor: "install" },
// ]

extractMarkdownLinks('See [the docs](https://example.com "Docs").');
// [
//     {
//         kind: "link",
//         text: "the docs",
//         url: "https://example.com",
//         title: "Docs",
//     },
// ]

formatMarkdownTable({
    header: ["name", "size"],
    rows: [["a", "1"]],
    align: ["left", "right"],
});
// "| name | size |\n| :--- | ---: |\n| a    |    1 |"

htmlToMarkdown("<h1>Hi</h1><p>A <b>bold</b> move.</p>");
// "# Hi\n\nA **bold** move."

htmlToMarkdown({
    html: '<a href="/docs">Docs</a>',
    baseUrl: "https://example.com",
});
// "[Docs](https://example.com/docs)"

closePartialMarkdown("See **the [docs](https://exa");
// "See **the docs**"

replaceMarkdownLinks({
    markdown: "[guide](guide.md)",
    replace: ({ url }) => `https://example.com/${url}`,
});
// "[guide](https://example.com/guide.md)"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it returns is a separate one. Markdown has no invalid text, so every document has an answer, and a document without a heading or a link gives `[]`. An error from the `replace` function of `replaceMarkdownLinks` is passed on.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.
- **CommonMark and GitHub.** The functions follow CommonMark and the parts GitHub adds, such as tables and heading anchors. Each function's JSDoc names what it leaves out.
- **Not a safety filter.** Nothing here renders Markdown or makes it safe to put in a page. Use a renderer for that, and clean its output, for example with `sanitizeHtml` of `@sgx4u/html-toolkit`.
- **Argument shape.** A function with no option takes the bare text. `extractCodeBlocks`, `splitMarkdownSections`, `formatCodeBlock` and `htmlToMarkdown` take the bare text or one flat object with their options. `replaceMarkdownLinks` and `formatMarkdownTable` take one flat object.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/FUNCTIONS.md) lists all 13 in one table; `pnpm functions` writes it and these lines.

<h3 id="read">Read</h3>

Take the parts of a Markdown document.

- [`extractHeadings`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/extract-headings/extract-headings.ts) — Returns the headings of a Markdown document, for a table of contents.
- [`extractMarkdownLinks`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/extract-markdown-links/extract-markdown-links.ts) — Returns the links and images of a Markdown document, in document order.
- [`extractCodeBlocks`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/extract-code-blocks/extract-code-blocks.ts) — Returns the fenced code blocks of Markdown text or a model reply.
- [`splitFrontMatter`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/split-front-matter/split-front-matter.ts) — Separates the front matter at the top of a Markdown file from the rest.
- [`splitMarkdownSections`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/split-markdown-sections/split-markdown-sections.ts) — Cuts a Markdown document into one section for each heading.
- [`extractMarkdownTables`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/extract-markdown-tables/extract-markdown-tables.ts) — Returns the tables of a Markdown document, in document order.

<h3 id="convert-and-write">Convert and write</h3>

Turn Markdown into plain text and HTML into Markdown, change or complete a document, and write code, text and tables as Markdown.

- [`stripMarkdown`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/strip-markdown/strip-markdown.ts) — Returns the plain text of a Markdown document, for a preview or a search index.
- [`replaceMarkdownLinks`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/replace-markdown-links/replace-markdown-links.ts) — Changes the addresses of the links and images of a Markdown document.
- [`closePartialMarkdown`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/close-partial-markdown/close-partial-markdown.ts) — Closes the Markdown that a text cut off in the middle leaves open, so a reply can be shown while it streams.
- [`htmlToMarkdown`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/html-to-markdown/html-to-markdown.ts) — Converts HTML to Markdown.
- [`escapeMarkdown`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/escape-markdown/escape-markdown.ts) — Escapes ASCII punctuation so CommonMark renders the text literally.
- [`formatMarkdownTable`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/format-markdown-table/format-markdown-table.ts) — Writes rows as a GitHub-flavoured Markdown table.
- [`formatCodeBlock`](https://github.com/sgx4u/toolkit/blob/release/markdown-toolkit/v1/packages/markdown/src/format-code-block/format-code-block.ts) — Writes code as a fenced Markdown code block.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
