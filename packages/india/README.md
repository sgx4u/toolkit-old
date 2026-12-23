<div align="center">
<h1 align="center">⚙️ @sgx4u/india-toolkit ⚙️</h1>

<h3 align="center">Reads Indian identifiers such as PAN, GSTIN, IFSC, CIN and PIN code, works out GST, and writes and reads UPI payment links.</h3>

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

`@sgx4u/india-toolkit` is 10 functions for Indian apps. They read a PAN, a GSTIN, a CIN, an IFSC and a PIN code, name the bank of an IFSC and the state of a PIN code, split an amount into its GST, and write and read UPI payment links. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It has no dependency.

This package does not give yes or no checks of those identifiers. Checks, formats and masks are in other packages:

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
    calculateGst,
    formatUpiLink,
    getIfscBankName,
    getPinCodeStates,
    parseCin,
    parseGstin,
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

parseCin("L17110MH1973PLC019786")?.stateName; // "Maharashtra"

getIfscBankName("HDFC0000001"); // "HDFC Bank"

getPinCodeStates("605001"); // ["Puducherry", "Tamil Nadu"]

calculateGst({
    amount: 1000,
    rate: 18,
    supplierStateCode: "27",
    placeOfSupplyStateCode: "29",
});
// {
//     taxableAmount: 1000,
//     centralTax: 0,
//     stateTax: 0,
//     unionTerritoryTax: 0,
//     integratedTax: 180,
//     total: 1180,
// }

formatUpiLink({
    payeeAddress: "shop@okaxis",
    payeeName: "Tea Shop",
    amount: 40,
});
// "upi://pay?pa=shop@okaxis&pn=Tea%20Shop&am=40.00&cu=INR"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing throws.** Text that is not valid gives `undefined`, and `getPinCodeStates` gives an empty list.
- **The types are the contract.** A function does not check the types of its arguments at run time.
- **Case and spaces.** For PAN, GSTIN, CIN and IFSC, letter case and spaces around the text do not matter, and the parts come back in upper case.
- **CIN state letters.** A CIN with state letters that the table does not have is still read, with `stateName` `undefined`.
- **Shape, not existence.** No function asks a registry whether a number was issued.
- **Argument shape.** A function that reads one text takes it bare. `calculateGst` and `formatUpiLink` take one object.
- **Rates and money.** A rate is in percent, an amount is in rupees, and money is worked out in whole paise.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/FUNCTIONS.md) lists all 10 in one table; `pnpm functions` writes it and these lines.

<h3 id="identifiers">Identifiers</h3>

Take an identifier apart.

- [`parsePan`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/parse-pan/parse-pan.ts) — Reads an Indian Permanent Account Number and the kind of its holder.
- [`parseGstin`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/parse-gstin/parse-gstin.ts) — Reads an Indian GST identification number and verifies its check digit.
- [`parseIfsc`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/parse-ifsc/parse-ifsc.ts) — Reads an Indian Financial System Code into its bank and branch codes.
- [`parseCin`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/parse-cin/parse-cin.ts) — Reads an Indian Corporate Identification Number of a company.
- [`getIfscBankName`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/get-ifsc-bank-name/get-ifsc-bank-name.ts) — Finds the name of the bank of an Indian Financial System Code.

<h3 id="places">Places</h3>

Find where a code belongs.

- [`getPinCodeRegion`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/get-pin-code-region/get-pin-code-region.ts) — Reads the postal region and circle of an Indian PIN code.
- [`getPinCodeStates`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/get-pin-code-states/get-pin-code-states.ts) — Finds the states and union territories of an Indian PIN code.

<h3 id="money">Tax and payments</h3>

Work out GST and move money by UPI.

- [`calculateGst`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/calculate-gst/calculate-gst.ts) — Splits an amount into its taxable value and Indian GST.
- [`formatUpiLink`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/format-upi-link/format-upi-link.ts) — Writes the `upi://pay` link of a payment, to open or to put in a QR code.
- [`parseUpiLink`](https://github.com/sgx4u/toolkit/blob/release/india-toolkit/v1/packages/india/src/parse-upi-link/parse-upi-link.ts) — Reads the fields of a `upi://pay` link, such as the text of a payment QR code.

<br />

<h2 id="data">🗂️ Data</h2>

The tables are dated copies, so a later change is not in them. Each table's file names its source and the date it was checked.

- **PIN code states:** the All India Pincode Directory of the Department of Posts, Government of India, from [data.gov.in](https://data.gov.in), used under the [Government Open Data License - India](https://data.gov.in/government-open-data-license-india).
- **Bank names:** the [Razorpay IFSC data set](https://github.com/razorpay/ifsc), which is in the public domain, held to the Reserve Bank of India's list of NEFT enabled banks.
- **CIN state letters:** the Ministry of Corporate Affairs' company master data on data.gov.in.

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
