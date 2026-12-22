<div align="center">
<h1 align="center">⚙️ @sgx4u/html-toolkit ⚙️</h1>

<h3 align="center">Escapes text for HTML, and reads and writes HTML character references by the HTML standard.</h3>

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

`@sgx4u/html-toolkit` is 4 functions for text that goes into HTML or comes out of it: escape and unescape the five markup characters, or every character reference of the HTML standard. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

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
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **Two sizes.** `escapeHtml` and `unescapeHtml` know five characters and are very small. The `Entities` pair carries the table of 2,125 names of the HTML standard.
- **Not a sanitizer.** Escaping makes text safe to show as text. It does not make someone else's HTML safe to render.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/FUNCTIONS.md) lists all 4 in one table; `pnpm functions` writes it and these lines.

<h3 id="escape">Five characters</h3>

Escape and unescape `&`, `<`, `>`, `"` and `'`.

- [`escapeHtml`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/escape-html/escape-html.ts) — Escapes the five ASCII characters that start HTML markup.
- [`unescapeHtml`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/unescape-html/unescape-html.ts) — Reverses {@link escapeHtml} and decodes numeric character references.

<h3 id="entities">Every reference</h3>

Use the full table of HTML names, or the XML or HTML 4 one.

- [`escapeHtmlEntities`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/escape-html-entities/escape-html-entities.ts) — Escapes characters that HTML or XML would treat as markup.
- [`unescapeHtmlEntities`](https://github.com/sgx4u/toolkit/blob/release/html-toolkit/v1/packages/html/src/unescape-html-entities/unescape-html-entities.ts) — Decodes HTML character references in the text.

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
