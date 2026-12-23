<div align="center">
<h1 align="center">⚙️ @sgx4u/random-toolkit ⚙️</h1>

<h3 align="center">Random integers, numbers and normal samples, from a seed, from the system's secure source or from Math.random.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/random-toolkit/v1/packages/random/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/random-toolkit` is 6 functions for random numbers: an integer or a number in a range, a sample from the bell curve, a source that repeats from a seed, a secure source, and integers drawn without repeats. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/random-toolkit       # pnpm
npm install @sgx4u/random-toolkit    # npm
yarn add @sgx4u/random-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    createSeededRandom,
    createUniqueRandomInteger,
    getSecureRandom,
    randomInteger,
    randomNumber,
} from "@sgx4u/random-toolkit";

randomInteger({ lower: 1, upper: 6 });
// an integer from 1 to 6

randomInteger({ lower: 100_000, upper: 999_999, random: getSecureRandom });
// a code that cannot be predicted

randomNumber({ lower: 10, upper: 20, random: () => 0.25 });
// 12.5

createSeededRandom(1)();
// 0.8317172497045249, every time

const draw = createUniqueRandomInteger({ lower: 1, upper: 3 });
draw?.();
// 1, 2 or 3, each once before any comes again
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** Bounds that are reversed, not finite or too far apart give `undefined`.
- **Bring your own source.** Every draw takes `random`, a function that returns a number from 0 up to 1. The default is `Math.random`.
- **Secrets need the secure source.** `Math.random` and a seeded source can be predicted. Pass `getSecureRandom` for codes and tokens.
- **Integers include both ends.** `randomNumber` leaves `upper` out.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/random-toolkit/v1/packages/random/FUNCTIONS.md) lists all 6 in one table; `pnpm functions` writes it and these lines.

<h3 id="draw">Draw</h3>

Get a random value.

- [`randomInteger`](https://github.com/sgx4u/toolkit/blob/release/random-toolkit/v1/packages/random/src/random-integer/random-integer.ts) — Returns a random integer from `lower` to `upper`, both included.
- [`randomNumber`](https://github.com/sgx4u/toolkit/blob/release/random-toolkit/v1/packages/random/src/random-number/random-number.ts) — Returns a random number from `lower` up to `upper`.
- [`randomGaussian`](https://github.com/sgx4u/toolkit/blob/release/random-toolkit/v1/packages/random/src/random-gaussian/random-gaussian.ts) — Returns a random number from a normal distribution, the bell curve.
- [`createUniqueRandomInteger`](https://github.com/sgx4u/toolkit/blob/release/random-toolkit/v1/packages/random/src/create-unique-random-integer/create-unique-random-integer.ts) — Returns a function that draws every integer of a range once, in random order, and then starts again.

<h3 id="sources">Sources</h3>

Choose where the randomness comes from.

- [`createSeededRandom`](https://github.com/sgx4u/toolkit/blob/release/random-toolkit/v1/packages/random/src/create-seeded-random/create-seeded-random.ts) — Returns a random source that repeats the same sequence for the same seed.
- [`getSecureRandom`](https://github.com/sgx4u/toolkit/blob/release/random-toolkit/v1/packages/random/src/get-secure-random/get-secure-random.ts) — Returns a number from 0 up to 1 from the system's secure random source.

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
