<div align="center">
<h1 align="center">⚙️ @sgx4u/version-toolkit ⚙️</h1>

<h3 align="center">Reads and compares versions, tests them against npm ranges and makes the next one.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/version-toolkit` is seven functions for version numbers such as `1.4.0` and `2.0.0-rc.1`: read one, order two, test one against a range as written in a `package.json`, pick the latest of a list, make the next one, name what changed and find one inside other text. Each one is a named export of one entry point. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/version-toolkit       # pnpm
npm install @sgx4u/version-toolkit    # npm
yarn add @sgx4u/version-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    compareVersions,
    findLatestVersion,
    incrementVersion,
    satisfiesVersionRange,
} from "@sgx4u/version-toolkit";

compareVersions({ first: "1.9.0", second: "1.10.0" });
// -1

satisfiesVersionRange({ version: "1.4.0", range: "^1.2.0 || >=3" });
// true

findLatestVersion({ versions: ["v1.9.0", "v1.10.0", "v2.0.0-rc.1"] });
// "v1.10.0"

incrementVersion({ version: "1.2.3", release: "minor" });
// "1.3.0"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **A version is `major.minor.patch`** with an optional pre-release and build data, as SemVer 2.0.0 defines it. A leading `v` is allowed. A leading zero, such as `24.04`, and a number above the safe integer range are not.
- **Comparing is wider than parsing.** `compareVersions`, `getVersionDifference`, `satisfiesVersionRange` and `findLatestVersion` also take one to four numeric parts, so `17.2` and `120.0.6099.109` work. `parseVersion` and `incrementVersion` take three.
- **Text that is not a version gives `undefined`.** It is never guessed at; `satisfiesVersionRange` answers `false` for it.
- **A bad range is a `RangeError`,** and so are a pre-release name that is not one and an unknown release type. Nothing else throws, and nothing is mutated.
- **Ranges are npm's.** `satisfiesVersionRange` lists where it differs from the `semver` package.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time, except the release type of `incrementVersion`, where an unknown one would give a wrong version.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/FUNCTIONS.md) lists it in one table; `pnpm functions` writes it and these lines.

<h3 id="reading">Reading</h3>

Read a version, or find one.

- [`parseVersion`](https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/src/parse-version/parse-version.ts) — Reads a SemVer 2.0.0 version into its parts, or gives `undefined` when the text is not one.
- [`extractVersion`](https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/src/extract-version/extract-version.ts) — Finds the first version in a text and gives it with three numeric parts, or `undefined` when there is none.

<h3 id="comparing">Comparing</h3>

Order versions and name what changed.

- [`compareVersions`](https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/src/compare-versions/compare-versions.ts) — Says which of two versions is the higher: `-1` when `first` is lower, `0` when they are equal and `1` when `first` is higher.
- [`getVersionDifference`](https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/src/get-version-difference/get-version-difference.ts) — Names the highest part in which two versions differ.
- [`findLatestVersion`](https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/src/find-latest-version/find-latest-version.ts) — Gives the highest version of a list, as it was written, or `undefined` when none fits.

<h3 id="ranges-and-releases">Ranges and releases</h3>

Test a version, or make the next one.

- [`satisfiesVersionRange`](https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/src/satisfies-version-range/satisfies-version-range.ts) — Reports whether a version fits a range written as in a `package.json`.
- [`incrementVersion`](https://github.com/sgx4u/toolkit/blob/release/version-toolkit/v1/packages/version/src/increment-version/increment-version.ts) — Gives the next version after `version`, or `undefined` when the text is not a version with three numeric parts.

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
