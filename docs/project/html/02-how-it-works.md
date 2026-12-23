<div align="center">
<h1 align="center">⚙️ How @sgx4u/html-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Which pair to use](#which-pair)
- [Escaping is not cleaning](#safety)
- [Reading HTML](#reading)
- [Changing and shortening HTML](#changing)
- [Plain text with links](#links)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="which-pair">⚖️ Which pair to use</h2>

To put text into a page, `escapeHtml` is enough. To read text that came from a page, use `unescapeHtmlEntities`, because a page can hold any of the names.

```ts
import { unescapeHtml, unescapeHtmlEntities } from "@sgx4u/html-toolkit";

unescapeHtml("caf&eacute;");
// "caf&eacute;"

unescapeHtmlEntities("caf&eacute;");
// "café"
```

<br />

<h2 id="safety">🛡️ Escaping is not cleaning</h2>

Escaped text shows its tags as letters. When you want to render HTML from someone else, use `sanitizeHtml`.

```ts
import { escapeHtml } from "@sgx4u/html-toolkit";

escapeHtml("<script>alert(1)</script>");
// "&lt;script&gt;alert(1)&lt;/script&gt;"
```

`sanitizeHtml` keeps an allowlist and removes the rest. An element that is not listed loses its tags and keeps its text; `script`, `style`, `svg`, `iframe` and the like go with their content.

```ts
import { sanitizeHtml } from "@sgx4u/html-toolkit";

sanitizeHtml('<a href="javascript:alert(1)" title="t">x</a>');
// '<a title="t">x</a>'
```

The [package README](../../../packages/html/README.md#sanitizing) lists what is kept.

<br />

<h2 id="reading">🌳 Reading HTML</h2>

`parseHtml` gives a tree. It closes what a page leaves open, and it never fails.

```ts
import { parseHtml, stripHtml } from "@sgx4u/html-toolkit";

parseHtml("<p>a<p>b").length;
// 2

stripHtml("a<br>b<script>x()</script>");
// "a\nb"
```

<br />

<h2 id="changing">✂️ Changing and shortening HTML</h2>

`findHtmlElements` gives the elements of the tree itself, so a change to them shows when `stringifyHtml` writes the tree. It knows tag names, ids, classes, attributes, descendants, children and lists. Another selector gives `undefined`, not an empty list.

```ts
import {
    findHtmlElements,
    parseHtml,
    stringifyHtml,
    truncateHtml,
} from "@sgx4u/html-toolkit";

const nodes = parseHtml('<img src="/a.png">');
for (const image of findHtmlElements({ nodes, selector: "img" }) ?? []) {
    image.attributes.loading = "lazy";
}
stringifyHtml(nodes);
// '<img src="/a.png" loading="lazy">'

truncateHtml({ html: "<p>Fish <b>and chips</b></p>", maximumLength: 9 });
// "<p>Fish <b>and…</b></p>"
```

Neither writing nor shortening cleans. Use `sanitizeHtml` on HTML that is not yours.

`extractHtmlMetadata` reads what a page says about itself. The values come from the page, so escape them before you show them.

<br />

<h2 id="links">🔗 Plain text with links</h2>

`linkifyText` escapes the whole text and links only web and email addresses, so the result is safe to put into a page. It finds them with `splitByLinks` of the string package, and links `www.example.com` with `https://` before it. A bare domain such as `example.com` stays text, and so does an email address with an international domain.

```ts
import { linkifyText } from "@sgx4u/html-toolkit";

linkifyText("<b> https://example.com.");
// '&lt;b&gt; <a href="https://example.com">https://example.com</a>.'
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/html-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package depends only on `@sgx4u/string-toolkit`. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
