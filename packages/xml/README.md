<div align="center">
<h1 align="center">📰 @sgx4u/xml-toolkit 📰</h1>

<h3 align="center">Reads XML into a tree, finds elements in it, and writes a tree back as XML.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/xml-toolkit/v1/packages/xml/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/xml-toolkit` is 3 functions for XML: read a feed, a sitemap or an API answer into a tree, find elements in it, and write a tree back as XML. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/xml-toolkit       # pnpm
npm install @sgx4u/xml-toolkit    # npm
yarn add @sgx4u/xml-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { findXmlElements, formatXml, parseXml } from "@sgx4u/xml-toolkit";

const root = parseXml(
    "<rss><channel><item><title>A &amp; B</title></item></channel></rss>",
);

if (root !== undefined) {
    findXmlElements({ element: root, path: "channel/item/title" });
    // [{ type: "element", name: "title", attributes: {},
    //    children: [{ type: "text", text: "A & B" }] }]
}

formatXml({
    element: {
        type: "element",
        name: "loc",
        attributes: {},
        children: [{ type: "text", text: "https://a.com/?b=1&c=2" }],
    },
    declaration: false,
});
// "<loc>https://a.com/?b=1&amp;c=2</loc>"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Right or `undefined`.** `parseXml` reads a well-formed XML 1.0 document, or gives `undefined`. It never guesses at a broken one.
- **Nothing in a DOCTYPE is used.** No entity it declares is expanded or loaded, so entity bombs and external entities do nothing. The DOCTYPE itself is skipped without being checked.
- **One shape.** An element, a text and a comment have the shape `parseHtml` of `@sgx4u/html-toolkit` gives. Children are always a list, and every value stays text.
- **Names are as written.** Case and prefix are kept, and namespaces are not resolved.
- **A limit of 500.** An element more than 500 deep is not read and not written.
- **Errors only when writing.** `formatXml` throws a `RangeError` for a tree XML cannot hold. No function changes its input.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/xml-toolkit/v1/packages/xml/FUNCTIONS.md) lists all 3 in one table; `pnpm functions` writes it and these lines.

<h3 id="reading">Reading</h3>

Read a document and get what you need from it.

- [`parseXml`](https://github.com/sgx4u/toolkit/blob/release/xml-toolkit/v1/packages/xml/src/parse-xml/parse-xml.ts) — Reads a well-formed XML 1.0 document into a tree and returns its root element, or `undefined` when the text is not well formed.
- [`findXmlElements`](https://github.com/sgx4u/toolkit/blob/release/xml-toolkit/v1/packages/xml/src/find-xml-elements/find-xml-elements.ts) — Finds every element at a path of names below an element, in the order of the document.

<h3 id="writing">Writing</h3>

Write a tree as a document.

- [`formatXml`](https://github.com/sgx4u/toolkit/blob/release/xml-toolkit/v1/packages/xml/src/format-xml/format-xml.ts) — Writes an element and everything inside it as an XML 1.0 document that `parseXml` reads back to the same tree.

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
