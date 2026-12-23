<div align="center">
<h1 align="center">⚙️ How @sgx4u/random-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Nothing throws](#contract)
- [Choosing a source](#sources)
- [Without repeats](#unique)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Nothing throws</h2>

No function changes a value you pass in, and none throws. Bounds that are reversed or not finite give `undefined`, and so does a range too wide to work with.

```ts
import { randomInteger } from "@sgx4u/random-toolkit";

randomInteger({ lower: 6, upper: 1 });
// undefined
```

<br />

<h2 id="sources">🎲 Choosing a source</h2>

Every draw takes `random`. Leave it out for `Math.random`, pass a seeded source to repeat a sequence, or pass `getSecureRandom` for anything secret.

```ts
import {
    createSeededRandom,
    getSecureRandom,
    randomInteger,
} from "@sgx4u/random-toolkit";

const level = createSeededRandom("level-1");

randomInteger({ lower: 1, upper: 6, random: level });
// the same rolls on every run

randomInteger({ lower: 1, upper: 6, random: getSecureRandom });
// a roll that cannot be predicted
```

<br />

<h2 id="unique">🃏 Without repeats</h2>

`createUniqueRandomInteger` deals a range like a deck: every integer once, then the deck is shuffled again. It remembers only what it has dealt.

```ts
import { createUniqueRandomInteger } from "@sgx4u/random-toolkit";

const deal = createUniqueRandomInteger({ lower: 1, upper: 52 });

deal?.();
// a card from 1 to 52
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/random-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
