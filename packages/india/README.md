<div align="center">
<h1 align="center">⚙️ @sgx4u/india-toolkit ⚙️</h1>

<h3 align="center">Reads the parts of a PAN, a GSTIN and an IFSC, and the region of an Indian PIN code.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/india-toolkit` is 4 functions that read Indian identifiers: the holder of a PAN, the state and PAN inside a GSTIN with its check digit verified, the bank and branch of an IFSC, and the postal region of a PIN code. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It has no dependency.

This package reads parts. Checks, formats and masks are in other packages:

- **Aadhaar:** `isNationalId` with `country: "IN"` in [`@sgx4u/validate-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/validate#readme).
- **PAN and GSTIN:** `isTaxId` with `country: "IN"`, in the same package.
- **IFSC, PIN code and UPI ID:** `isBankCode`, `isPostalCode` (six digits without a space) and `isUpiId`, in the same package.
- **Mobile numbers:** `isPhoneNumber` and `formatPhoneNumber` in [`@sgx4u/phone-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/phone#readme).
- **Masking:** `maskString` in [`@sgx4u/redact-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/redact#readme).

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/india-toolkit       # pnpm
npm install @sgx4u/india-toolkit    # npm
yarn add @sgx4u/india-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    getPinCodeRegion,
    parseGstin,
    parseIfsc,
    parsePan,
} from "@sgx4u/india-toolkit";

parsePan("abcpd1234f");
// { pan: "ABCPD1234F", holderType: "individual" }

parseGstin("27ABCPD1234F1ZC");
// {
//     gstin: "27ABCPD1234F1ZC",
//     stateCode: "27",
//     stateName: "Maharashtra",
//     pan: "ABCPD1234F",
//     entityNumber: "1",
//     checkCharacter: "C",
// }

parseIfsc("SBIN0001234");
// { ifsc: "SBIN0001234", bankCode: "SBIN", branchCode: "001234" }

getPinCodeRegion("110 001");
// { region: "Northern", circle: "Delhi" }
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing throws.** Text that is not valid gives `undefined`.
- **The types are the contract.** A function takes a string and does not check its type at run time.
- **Case and spaces.** Letter case and spaces around the text do not matter, and the parts come back in upper case.
- **Shape, not existence.** No function asks a registry whether a number was issued.
- **Argument shape.** Every function takes the bare text.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/FUNCTIONS.md) lists all 4 in one table; `pnpm functions` writes it and these lines.

<h3 id="identifiers">Identifiers</h3>

Take an identifier apart.

- [`parsePan`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/parse-pan/parse-pan.ts) — Reads an Indian Permanent Account Number and the kind of its holder.
- [`parseGstin`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/parse-gstin/parse-gstin.ts) — Reads an Indian GST identification number and verifies its check digit.
- [`parseIfsc`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/parse-ifsc/parse-ifsc.ts) — Reads an Indian Financial System Code into its bank and branch codes.

<h3 id="places">Places</h3>

Find where a code belongs.

- [`getPinCodeRegion`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/get-pin-code-region/get-pin-code-region.ts) — Reads the postal region and circle of an Indian PIN code.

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
