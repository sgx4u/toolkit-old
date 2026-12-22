<div align="center">
<h1 align="center">⚙️ How @sgx4u/phone-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Three forms](#forms)
- [Why the country matters](#country)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="forms">✍️ Three forms</h2>

`"e164"` is for storage, `"international"` for a reader anywhere, and `"national"` for a reader in the country.

```ts
import { formatPhoneNumber } from "@sgx4u/phone-toolkit";

const text = "+442079460958";

formatPhoneNumber({ text, format: "international" });
// "+44 20 7946 0958"

formatPhoneNumber({ text, format: "national" });
// "020 7946 0958"
```

<br />

<h2 id="country">🌍 Why the country matters</h2>

The same digits are a number in one country and nothing in another. Without a country and without `+`, there is no way to know.

```ts
import { isPhoneNumber } from "@sgx4u/phone-toolkit";

isPhoneNumber("2015550123");
// false

isPhoneNumber({ text: "2015550123", country: "US" });
// true
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/phone-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
