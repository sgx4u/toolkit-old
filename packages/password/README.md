<div align="center">
<h1 align="center">⚙️ @sgx4u/password-toolkit ⚙️</h1>

<h3 align="center">Checks passwords against a policy and a list of common passwords, and scores how hard they are to guess.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/password-toolkit/v1/packages/password/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/password-toolkit` is 4 functions for judging a password: check it against a policy, list what the policy misses, look it up among common passwords, and estimate how many guesses it takes. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/password-toolkit       # pnpm
npm install @sgx4u/password-toolkit    # npm
yarn add @sgx4u/password-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    getPasswordStrength,
    isCommonPassword,
    isStrongPassword,
    listPasswordIssues,
} from "@sgx4u/password-toolkit";

isStrongPassword("Abcdef1!");
// true

listPasswordIssues("abcdef");
// ["minimum-length", "uppercase", "number", "symbol"]

isCommonPassword("123456");
// true

getPasswordStrength("correct horse battery staple").score;
// 4
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **A policy is not strength.** `Password1!` meets the usual policy and is easy to guess. Use `getPasswordStrength` or `isCommonPassword` as well.
- **A high score is not a promise.** A password with a high score can still be in a leak.
- **The list is data.** `isCommonPassword` and `getPasswordStrength` bring about 35 kB (compressed) of passwords. The two policy functions bring nothing.
- **Nothing leaves the call.** The functions keep and send nothing.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/password-toolkit/v1/packages/password/FUNCTIONS.md) lists all 4 in one table; `pnpm functions` writes it and these lines.

<h3 id="policy">Policy</h3>

Check the rules a form states.

- [`isStrongPassword`](https://github.com/sgx4u/toolkit/blob/release/password-toolkit/v1/packages/password/src/is-strong-password/is-strong-password.ts) — Reports whether the text meets a password policy.
- [`listPasswordIssues`](https://github.com/sgx4u/toolkit/blob/release/password-toolkit/v1/packages/password/src/list-password-issues/list-password-issues.ts) — Lists the password-policy rules the text fails.

<h3 id="guessing">Guessing</h3>

See how easy a password is to guess.

- [`isCommonPassword`](https://github.com/sgx4u/toolkit/blob/release/password-toolkit/v1/packages/password/src/is-common-password/is-common-password.ts) — Reports whether text is one of the most common passwords.
- [`getPasswordStrength`](https://github.com/sgx4u/toolkit/blob/release/password-toolkit/v1/packages/password/src/get-password-strength/get-password-strength.ts) — Estimates how many guesses a password takes.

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
