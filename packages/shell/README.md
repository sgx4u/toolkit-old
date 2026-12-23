<div align="center">
<h1 align="center">⚙️ @sgx4u/shell-toolkit ⚙️</h1>

<h3 align="center">Reads a POSIX shell command line into its commands and arguments, and quotes an argument for one.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/shell-toolkit/v1/packages/shell/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/shell-toolkit` is 3 functions for the command line of a POSIX shell: read a line into its commands, split a command into its arguments, and quote a text so it is one argument. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/shell-toolkit       # pnpm
npm install @sgx4u/shell-toolkit    # npm
yarn add @sgx4u/shell-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    parseShellCommand,
    quoteShellArgument,
    splitShellArguments,
} from "@sgx4u/shell-toolkit";

parseShellCommand("npm test && git push")?.map((command) => command.arguments);
// [["npm", "test"], ["git", "push"]]

splitShellArguments("git commit -m 'first version'");
// ["git", "commit", "-m", "first version"]

quoteShellArgument("hello world");
// "'hello world'"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **POSIX shells only.** The rules are those of `sh` and `bash`. Windows `cmd.exe` and PowerShell quote differently and are not covered.
- **Nothing is expanded and nothing runs.** `parseShellCommand` marks a command with a variable, a glob, braces, a tilde or a `$'...'` word. To `splitShellArguments`, those and `|` and `;` are plain characters.
- **Not read is `undefined`.** A reader gives `undefined` for text it cannot read, so refuse such a command.
- **Checking is not sandboxing.** A program you allow can run others, such as `sh -c`, `xargs` or a package script.
- **Quoting reads back.** `splitShellArguments` gives back the text `quoteShellArgument` was given.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/shell-toolkit/v1/packages/shell/FUNCTIONS.md) lists all 3 in one table; `pnpm functions` writes it and these lines.

<h3 id="arguments">Arguments</h3>

Read a command line, split a command, or quote one argument.

- [`parseShellCommand`](https://github.com/sgx4u/toolkit/blob/release/shell-toolkit/v1/packages/shell/src/parse-shell-command/parse-shell-command.ts) — Reads a `sh` or `bash` command line into its simple commands, without running or expanding anything, so you can check what it would run.
- [`splitShellArguments`](https://github.com/sgx4u/toolkit/blob/release/shell-toolkit/v1/packages/shell/src/split-shell-arguments/split-shell-arguments.ts) — Splits a command line as a POSIX shell does, without expansion.
- [`quoteShellArgument`](https://github.com/sgx4u/toolkit/blob/release/shell-toolkit/v1/packages/shell/src/quote-shell-argument/quote-shell-argument.ts) — Quotes one argument for a POSIX shell so `splitShellArguments` reads it back as the same text.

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
