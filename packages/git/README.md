<div align="center">
<h1 align="center">⚙️ @sgx4u/git-toolkit ⚙️</h1>

<h3 align="center">Reads Conventional Commits messages into their type, scope, description and footers.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/git-toolkit/v1/packages/git/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/git-toolkit` is one function today: it reads a commit message written by Conventional Commits 1.0.0. It is a named export of one entry point. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/git-toolkit       # pnpm
npm install @sgx4u/git-toolkit    # npm
yarn add @sgx4u/git-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { parseConventionalCommit } from "@sgx4u/git-toolkit";

parseConventionalCommit("feat(parser): add logfmt");
// {
//     type: "feat",
//     scope: "parser",
//     breaking: false,
//     description: "add logfmt",
//     body: undefined,
//     footers: [],
// }

parseConventionalCommit("fix!: drop the old API")?.breaking;
// true

parseConventionalCommit("not a commit");
// undefined
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **No answer is `undefined`.** A message whose first line is not `type(scope): description` gives `undefined`, so the function is also a check.
- **The specification decides.** `!` marks a breaking change, and a body starts after a blank line.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/git-toolkit/v1/packages/git/FUNCTIONS.md) lists it in one table; `pnpm functions` writes it and these lines.

<h3 id="commit-messages">Commit messages</h3>

Read a commit message.

- [`parseConventionalCommit`](https://github.com/sgx4u/toolkit/blob/release/git-toolkit/v1/packages/git/src/parse-conventional-commit/parse-conventional-commit.ts) — Reads a Conventional Commits 1.0.0 message.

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
