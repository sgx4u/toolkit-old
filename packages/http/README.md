<div align="center">
<h1 align="center">⚙️ @sgx4u/http-toolkit ⚙️</h1>

<h3 align="center">Reads HTTP header values: Accept-Language, language negotiation and Link.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/http-toolkit` is 3 functions that read the values of HTTP headers: `Accept-Language`, the choice of a language from it, and `Link`. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/http-toolkit       # pnpm
npm install @sgx4u/http-toolkit    # npm
yarn add @sgx4u/http-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    negotiateLanguage,
    parseAcceptLanguage,
    parseLinkHeader,
} from "@sgx4u/http-toolkit";

parseAcceptLanguage("en-US,en;q=0.9");
// [{ tag: "en-US", quality: 1 }, { tag: "en", quality: 0.9 }]

negotiateLanguage({ header: "en-GB", supported: ["en", "de"] });
// "en"

parseLinkHeader('<https://example.com/2>; rel="next"');
// [{ url: "https://example.com/2", rel: ["next"], parameters: {} }]
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **The value, not the header.** A function takes the text after the colon. It does not read a request or a `Headers` object.
- **Bad parts are left out.** An entry that breaks the grammar is skipped, and the rest of the header is still read.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/FUNCTIONS.md) lists all 3 in one table; `pnpm functions` writes it and these lines.

<h3 id="languages">Languages</h3>

Read `Accept-Language` and pick a language.

- [`parseAcceptLanguage`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-accept-language/parse-accept-language.ts) — Reads an `Accept-Language` header as language ranges, highest quality first.
- [`negotiateLanguage`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/negotiate-language/negotiate-language.ts) — Picks the best supported language for an `Accept-Language` header.

<h3 id="links">Links</h3>

Read a `Link` header.

- [`parseLinkHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-link-header/parse-link-header.ts) — Reads an HTTP `Link` header (RFC 8288) as a list of links, in order.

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
