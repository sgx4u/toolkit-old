<div align="center">
<h1 align="center">⚙️ How @sgx4u/xml-toolkit Works ⚙️</h1>

<h3 align="center">The rules the functions follow, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [The tree](#tree)
- [Right or no answer](#no-answer)
- [Spaces](#spaces)
- [DOCTYPE](#doctype)
- [Finding elements](#finding)
- [Writing](#writing)

<br />

<h2 id="tree">🌳 The tree</h2>

`parseXml` gives the root element. An element has a `name`, `attributes` and a list of `children`, which are elements, texts and comments. Names keep their case and prefix, and every value stays text.

```ts
import { parseXml } from "@sgx4u/xml-toolkit";

parseXml('<price currency="INR"><![CDATA[007]]></price>');
// { type: "element", name: "price", attributes: { currency: "INR" },
//   children: [{ type: "text", text: "007" }] }
```

CDATA sections and references become part of the text. The declaration, processing instructions and anything outside the root are left out.

<br />

<h2 id="no-answer">❓ Right or no answer</h2>

A text that is not [well formed](../../glossary.md#xml-words) gives `undefined`: a wrong end tag, a second root, a repeated attribute, an unknown reference such as `&nbsp;`, or an element more than 500 deep.

```ts
parseXml("<a><b></a></b>");
// undefined
```

The text is already decoded. If a file is not UTF-8, decode it with the right `TextDecoder` first.

<br />

<h2 id="spaces">␣ Spaces</h2>

An indented file has spaces and line breaks between its elements. They are left out when an element holds elements or comments and no other text. Spaces inside an element with only text are kept, and so is a space between two elements on one line.

```ts
parseXml("<a>\n    <b>  </b>\n</a>");
// the children of a are [b], and the text of b is "  "
```

To keep every space, the document says `xml:space="preserve"`.

<br />

<h2 id="doctype">🛡️ DOCTYPE</h2>

A `<!DOCTYPE>` is skipped. Its entities are never defined or loaded, so a small file cannot grow into a huge one and cannot read a local file. A document that uses such an entity gives `undefined`.

<br />

<h2 id="finding">🔎 Finding elements</h2>

`findXmlElements` follows names from the children of an element. One match and many look the same: a list.

```ts
import { findXmlElements } from "@sgx4u/xml-toolkit";

const feed = parseXml("<rss><channel><item/></channel></rss>");
findXmlElements({ element: feed!, path: "channel/item" }).length;
// 1
```

<br />

<h2 id="writing">✍️ Writing</h2>

`formatXml` escapes text and attribute values and indents by 2 spaces. An element with text in it is written on one line, so no spaces are added to the text. What it writes, `parseXml` reads back to the same tree.

```ts
import { formatXml } from "@sgx4u/xml-toolkit";

formatXml({
    element: {
        type: "element",
        name: "urlset",
        attributes: {},
        children: [
            { type: "element", name: "url", attributes: {}, children: [] },
        ],
    },
});
// '<?xml version="1.0" encoding="UTF-8"?>\n<urlset>\n  <url/>\n</urlset>'
```

A name that is not an XML name, or a character XML cannot hold such as U+0000, throws a `RangeError`. Remove such characters from data you did not write before you build the tree.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
