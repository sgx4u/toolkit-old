<div align="center">
<h1 align="center">⚙️ @sgx4u/glob-toolkit ⚙️</h1>

<h3 align="center">Matches paths against glob patterns, turns a glob into a regular expression, and escapes names.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/glob-toolkit/v1/packages/glob/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/glob-toolkit` is 3 functions for glob patterns such as `src/**/*.ts`: check a path against one or a list, turn one into a regular expression, and escape a file name. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/glob-toolkit       # pnpm
npm install @sgx4u/glob-toolkit    # npm
yarn add @sgx4u/glob-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { escapeGlob, globToRegExp, matchesGlob } from "@sgx4u/glob-toolkit";

matchesGlob({ path: "src/index.ts", pattern: "src/*.ts" });
// true

matchesGlob({ path: "readme.md", pattern: ["*.ts", "*.md"] });
// true

globToRegExp("*.ts").test("src/index.ts");
// false

matchesGlob({ path: "src/a.test.ts", pattern: ["src/**", "!src/*.test.ts"] });
// false

escapeGlob("app/[id]");
// "app/\\[id\\]"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **Paths use `/`.** Turn a Windows `\` into `/` before the call. In a pattern, `\` escapes the next character.
- **A list applies in order.** A `!` pattern takes away what earlier ones matched. A list of only `!` patterns starts with every path.
- **Braces work inside groups.** `!(*.{test,spec}).ts` is `!(*.test|*.spec).ts`.
- **A leading `./` is ignored**, in the path and in the pattern.
- **A leading dot is special.** `*` does not match `.env` unless you pass `dot: true`. `**` skips hidden names too, so in `["**/.env*", "!node_modules/**"]` the exclusion does not take away `node_modules/pkg/.env` without it.
- **`.` and `..` are never matched by a wildcard**, also with `dot: true`.
- **`matchesGlob` never backtracks.** Its time grows with the length of the pattern, with each brace alternative written out, times the path length.
- **Limits.** Braces that expand past 256 alternatives, nest deeper than 64 or take more than 1 million characters to expand, a group that braces give more than 256 options, more than 32 `!(…)` groups, groups nested deeper than 64, and a `!(…)` inside `*(…)` or `+(…)` match nothing. `globToRegExp` also gives an expression that matches nothing for a pattern that could backtrack badly, whose source would be longer than 30,000 characters, or whose `!(…)` copies pass 100,000 pieces; its `source` is then `(?!)`.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/glob-toolkit/v1/packages/glob/FUNCTIONS.md) lists all 3 in one table; `pnpm functions` writes it and these lines.

<h3 id="globs">Globs</h3>

Match a path, build the expression that does, or escape a name.

- [`matchesGlob`](https://github.com/sgx4u/toolkit/blob/release/glob-toolkit/v1/packages/glob/src/matches-glob/matches-glob.ts) — Reports whether `path` matches a glob `pattern`, or a list of patterns with `!` exclusions.
- [`globToRegExp`](https://github.com/sgx4u/toolkit/blob/release/glob-toolkit/v1/packages/glob/src/glob-to-reg-exp/glob-to-reg-exp.ts) — Builds an anchored regular expression from a glob `pattern`.
- [`escapeGlob`](https://github.com/sgx4u/toolkit/blob/release/glob-toolkit/v1/packages/glob/src/escape-glob/escape-glob.ts) — Escapes the glob characters of `text`, so the pattern matches only that text.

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
