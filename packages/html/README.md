<div align="center">
<h1 align="center">⚙️ @sgx4u/html-toolkit ⚙️</h1>

<h3 align="center">Escapes and decodes HTML text, parses HTML into a tree, cleans untrusted HTML by an allowlist and takes its readable text.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/html-toolkit` is 7 functions for HTML: escape and unescape the five markup characters or every character reference of the HTML standard, parse HTML into a tree, clean untrusted HTML by an allowlist, and take its readable text. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/html-toolkit       # pnpm
npm install @sgx4u/html-toolkit    # npm
yarn add @sgx4u/html-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    escapeHtml,
    escapeHtmlEntities,
    sanitizeHtml,
    stripHtml,
    unescapeHtml,
    unescapeHtmlEntities,
} from "@sgx4u/html-toolkit";

escapeHtml("Fish & <chips>");
// "Fish &amp; &lt;chips&gt;"

unescapeHtml("&lt;b&gt;");
// "<b>"

escapeHtmlEntities("café");
// "caf&eacute;"

unescapeHtmlEntities("&eacute; &#x3C;");
// "é <"

sanitizeHtml('<p onclick="x()">Hi<script>alert(1)</script></p>');
// "<p>Hi</p>"

sanitizeHtml({ html: "<p>a <b>b</b></p>", allowedTags: ["b"] });
// "a <b>b</b>"

stripHtml("<h1>Hi</h1><p>Fish &amp; <b>chips</b></p>");
// "Hi\nFish & chips"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **Two sizes.** `escapeHtml` and `unescapeHtml` know five characters and are very small. The `Entities` pair, `parseHtml`, `sanitizeHtml` and `stripHtml` carry the table of 2,125 names of the HTML standard.
- **Escaping is not cleaning.** Escape text you want to show. Use `sanitizeHtml` for someone else's HTML you want to render.
- **A tolerant parser.** `parseHtml`, `sanitizeHtml` and `stripHtml` read any text. It is not the full tree construction of a browser.
- **Argument shape.** `sanitizeHtml` takes the bare HTML or one flat object with `html` and its allowlists.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/FUNCTIONS.md) lists all 7 in one table; `pnpm functions` writes it and these lines.

<h3 id="escape">Five characters</h3>

Escape and unescape `&`, `<`, `>`, `"` and `'`.

- [`escapeHtml`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/escape-html/escape-html.ts) — Escapes the five ASCII characters that start HTML markup.
- [`unescapeHtml`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/unescape-html/unescape-html.ts) — Reverses {@link escapeHtml} and decodes numeric character references.

<h3 id="entities">Every reference</h3>

Use the full table of HTML names, or the XML or HTML 4 one.

- [`escapeHtmlEntities`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/escape-html-entities/escape-html-entities.ts) — Escapes characters that HTML or XML would treat as markup.
- [`unescapeHtmlEntities`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/unescape-html-entities/unescape-html-entities.ts) — Decodes HTML character references in the text.

<h3 id="html">Read and clean HTML</h3>

Parse HTML, keep the safe part of it, or take its text.

- [`parseHtml`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/parse-html/parse-html.ts) — Parses HTML into a tree of elements, text and comments.
- [`sanitizeHtml`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/sanitize-html/sanitize-html.ts) — Removes everything but an allowlist from untrusted HTML.
- [`stripHtml`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/strip-html/strip-html.ts) — Returns the readable text of HTML.

<br />

<h2 id="sanitizing">🛡️ What `sanitizeHtml` keeps</h2>

- **Elements:** `a abbr b blockquote br caption cite code dd del dfn div dl dt em figcaption figure h1` to `h6`, `hr i img ins kbd li mark ol p pre q s samp small span strong sub sup table tbody td tfoot th thead time tr u ul`.
- **Attributes:** `title`, `lang` and `dir` everywhere; `href` on `a`; `src`, `alt`, `width` and `height` on `img`; `start` on `ol`; `colspan`, `rowspan` and `scope` on cells; `datetime` on `time`; `cite` on quotes.
- **Addresses:** `http`, `https`, `mailto` and relative ones.
- **Never:** `script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, `template`, `noscript`, `xmp`, `plaintext`, `noembed`, `noframes`, `base`, `meta`, `link`, event attributes, `style`, `srcdoc`, and `javascript:` or `vbscript:` addresses.

Forms and `id` or `name` can be listed, at your own risk: a form from a stranger can ask for a password, and an `id` or `name` can shadow a property of your page. There is no size limit on the input, so set one. Report a way around the allowlist as [SECURITY.md](https://github.com/sgx4u/toolkit/blob/develop/SECURITY.md) describes.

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
