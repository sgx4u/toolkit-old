<div align="center">
<h1 align="center">⚙️ How @sgx4u/version-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Bad input](#bad-input)
- [Order](#order)
- [Ranges](#ranges)
- [The next version](#next)
- [Versions inside text](#text)
- [What you can import](#import)

<br />

<h2 id="bad-input">🧊 Bad input</h2>

Text that is not a version is never guessed at: the answer is `undefined`, or `false` from `satisfiesVersionRange`. A range that is not one is a `RangeError`, because a silent `false` would hide the mistake. So are a pre-release name that is not one and a release type that `incrementVersion` does not know, such as `premajor`. Nothing else throws. Apart from that release type, a function takes what its types say, so check unknown data, such as parsed JSON, before the call.

<br />

<h2 id="order">⚖️ Order</h2>

Numbers compare as numbers, a pre-release is lower than its release, and build data after `+` is ignored. Versions with one to four numbers can be compared; a missing number is 0.

```ts
import { compareVersions } from "@sgx4u/version-toolkit";

compareVersions({ first: "1.9.0", second: "1.10.0" }); // -1
compareVersions({ first: "1.0.0", second: "1.0.0-rc.1" }); // 1
compareVersions({ first: "17", second: "17.0.0" }); // 0
```

<br />

<h2 id="ranges">🎯 Ranges</h2>

Ranges are written as npm writes them. `^` allows changes that keep the first number that is not 0, so `^0.2.3` stops before `0.3.0`. A pre-release fits only when the range names a pre-release of the same version, unless you set `includePrereleases`.

```ts
import {
    findLatestVersion,
    satisfiesVersionRange,
} from "@sgx4u/version-toolkit";

satisfiesVersionRange({ version: "0.3.0", range: "^0.2.3" }); // false
findLatestVersion({ versions: ["1.4.0", "1.5.2", "2.0.0"], range: "^1.0.0" }); // "1.5.2"
```

<br />

<h2 id="next">⬆️ The next version</h2>

`incrementVersion` does what `semver` does. A pre-release of a release is finished, not skipped.

```ts
import { incrementVersion } from "@sgx4u/version-toolkit";

incrementVersion({
    version: "1.2.3",
    release: "minor",
    prereleaseName: "beta",
}); // "1.3.0-beta.0"
incrementVersion({ version: "1.3.0-beta.1", release: "patch" }); // "1.3.0"
```

<br />

<h2 id="text">🔎 Versions inside text</h2>

`extractVersion` takes the first number that has a dot and another number after it, with up to three numbers in all. A single number is taken only when the text has no such one. It is for text you know holds a version, such as a tag or the output of `--version`.

```ts
import { extractVersion } from "@sgx4u/version-toolkit";

extractVersion("git version 2.45.1.windows.1"); // "2.45.1"
extractVersion("app@2.1"); // "2.1.0"
extractVersion("python3 3.12.1"); // "3.12.1"
extractVersion("node 22"); // "22.0.0"
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/version-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
