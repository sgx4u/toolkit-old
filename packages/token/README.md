<div align="center">
<h1 align="center">⚙️ @sgx4u/token-toolkit ⚙️</h1>

<h3 align="center">Counts the tokens of OpenAI's o200k_base encoding, and estimates a token count from the characters of a text.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/token-toolkit/v1/packages/token/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/token-toolkit` is 2 functions that say how many tokens a text is for a language model: an exact count for OpenAI's `o200k_base` encoding, and a quick estimate for any model. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/token-toolkit       # pnpm
npm install @sgx4u/token-toolkit    # npm
yarn add @sgx4u/token-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { countTokens, estimateTokenCount } from "@sgx4u/token-toolkit";

countTokens("Hello, world!");
// 4

estimateTokenCount("Hello, world!");
// 5
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and ordinary text never throws.** No function changes its input, and every list or object it makes is a separate one. The one exception: `countTokens` throws a `RangeError` when a text holds a character above U+00FF and an unbroken run of millions of letters or symbols.
- **Exact for one encoding.** `countTokens` is exact for GPT-4o, GPT-4.1, GPT-5, o1, o3 and the other models of `o200k_base`. Other models count differently.
- **The estimate is usually high.** Letters and spaces cost little; digits, capitals inside a word and symbols cost more. On its test samples of English, French, German and Spanish prose, JSON, CSV, UUIDs, ISO dates, URLs, Base64, logs, Markdown tables, TypeScript, Python, CSS and HTML it is from the exact `o200k_base` count to 35% over it. On the Chinese and Japanese samples it is about 30% over, and on Russian, Hindi, Arabic, Thai, Greek, Hebrew, Bengali and Tamil text about two to three times the count. Other text can fall outside these ranges: short sentences and capitals can be well over, and columns of numbers padded with spaces and indented JSON arrays of numbers under. It can also be under for some Latin-script languages and for minified code, and far under for random letters and some scripts, such as Ethiopic. Keep a margin below a hard limit.
- **The vocabulary is large.** `countTokens` adds about 1 MB (compressed) to a bundle and reads it on the first call. `estimateTokenCount` adds almost nothing.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/token-toolkit/v1/packages/token/FUNCTIONS.md) lists all 2 in one table; `pnpm functions` writes it and these lines.

<h3 id="count">Count</h3>

Count or estimate the tokens of a text.

- [`countTokens`](https://github.com/sgx4u/toolkit/blob/release/token-toolkit/v1/packages/token/src/count-tokens/count-tokens.ts) — Counts the tokens of `text` in OpenAI's `o200k_base` encoding.
- [`estimateTokenCount`](https://github.com/sgx4u/toolkit/blob/release/token-toolkit/v1/packages/token/src/estimate-token-count/estimate-token-count.ts) — Estimates how many tokens a language model would count for `text`, without a tokenizer.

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
