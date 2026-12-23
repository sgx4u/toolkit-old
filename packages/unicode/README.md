<div align="center">
<h1 align="center">⚙️ @sgx4u/unicode-toolkit ⚙️</h1>

<h3 align="center">Finds, removes and reveals hidden characters, and spots look-alike and mixed-script text.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/unicode-toolkit` is 9 functions that protect a prompt, a user name or a pasted text from characters a reader cannot see or cannot tell apart: find, remove, mark and reveal hidden characters, compare look-alike texts, and name the scripts of a text. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It has no runtime dependency.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/unicode-toolkit       # pnpm
npm install @sgx4u/unicode-toolkit    # npm
yarn add @sgx4u/unicode-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    areConfusable,
    escapeHiddenCharacters,
    isMixedScript,
    revealHiddenText,
    stripHiddenCharacters,
} from "@sgx4u/unicode-toolkit";

stripHiddenCharacters("pay\u200Bpal");
// "paypal"

escapeHiddenCharacters("pay\u200Bpal");
// "pay<U+200B>pal"

revealHiddenText("Hi\u{E0072}\u{E0075}\u{E006E}");
// "run"

areConfusable({ first: "paypal", second: "p\u0430ypal" });
// true

isMixedScript("p\u0430ypal");
// true
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list it returns is a separate one.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.
- **Ordinary text stays whole.** Emoji sequences, the flags of England, Scotland and Wales, the joiners that scripts such as Arabic and the Indic ones need, and the direction marks of right-to-left text are not reported.
- **A guard, not a proof.** These functions catch hidden and look-alike characters. They do not tell whether a text is safe, and a model or a page still has to treat it as untrusted.
- **Unicode data.** Scripts and properties come from your runtime. The look-alike table is Unicode 18.0.0, under the [Unicode License v3](https://www.unicode.org/license.txt), whose notice is in the data file.
- **Argument shape.** A function with no option takes the bare text. `findHiddenCharacters`, `hasHiddenCharacters`, `stripHiddenCharacters` and `escapeHiddenCharacters` take the bare text or one flat object with `text` and `kinds`. `areConfusable` takes one flat object.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/FUNCTIONS.md) lists all 9 in one table; `pnpm functions` writes it and these lines.

<h3 id="hidden-characters">Hidden characters</h3>

See what a text hides, and take it out.

- [`findHiddenCharacters`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/find-hidden-characters/find-hidden-characters.ts) — Lists the hidden characters of a text: the ones a reader cannot see.
- [`hasHiddenCharacters`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/has-hidden-characters/has-hidden-characters.ts) — Tells whether a text holds a hidden character.
- [`stripHiddenCharacters`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/strip-hidden-characters/strip-hidden-characters.ts) — Removes the hidden characters from a text.
- [`escapeHiddenCharacters`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/escape-hidden-characters/escape-hidden-characters.ts) — Writes each hidden character as `<U+200B>`, so a person can see it.
- [`revealHiddenText`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/reveal-hidden-text/reveal-hidden-text.ts) — Reads the text smuggled into a text as invisible tag characters or variation selectors.

<h3 id="look-alikes-and-scripts">Look-alikes and scripts</h3>

Spot a name that imitates another one.

- [`toConfusableSkeleton`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/to-confusable-skeleton/to-confusable-skeleton.ts) — Returns the UTS #39 skeleton of a text, the form to compare look-alikes by.
- [`areConfusable`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/are-confusable/are-confusable.ts) — Tells whether two texts look alike, such as a name and its spoof.
- [`getScripts`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/get-scripts/get-scripts.ts) — Lists the Unicode scripts a text is written in, such as `Latin` or `Greek`.
- [`isMixedScript`](https://github.com/sgx4u/toolkit/blob/release/unicode-toolkit/v1/packages/unicode/src/is-mixed-script/is-mixed-script.ts) — Tells whether a text mixes scripts in a way that ordinary writing does not.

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
