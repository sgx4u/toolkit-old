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
- [Pasted numbers](#pasted)
- [Country and line type](#line-type)
- [While a person types](#typing)
- [Numbers inside a text](#finding)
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

<h2 id="pasted">📋 Pasted numbers</h2>

Web pages, documents and contact apps put characters into a number that look like a space or a hyphen and are not one. All functions read them: no-break spaces, typographic dashes, invisible direction marks, a full-width `+`, and digits of other scripts, such as Arabic-Indic. A tab is read as a space, except by `findPhoneNumbers`, where it ends a number. A line break ends one everywhere.

<br />

<h2 id="line-type">☎️ Country and line type</h2>

The numbering plan says which country a number is in and what its digits were set aside for. Use it to refuse a landline before you send a text message, or a paid line before you call back.

```ts
import { parsePhoneNumber } from "@sgx4u/phone-toolkit";

parsePhoneNumber("+44 7400 123456");
// { country: "GB", callingCode: "44", nationalNumber: "7400123456", type: "mobile" }
```

Some countries, such as the United States and Canada, give mobiles and landlines the same numbers. Their type is `"fixedLineOrMobile"`.

<br />

<h2 id="typing">⌨️ While a person types</h2>

Call `formatPartialPhoneNumber` with everything typed so far. It only groups the digits; it never adds or removes one, and it does not say whether the number is valid.

```ts
import { formatPartialPhoneNumber } from "@sgx4u/phone-toolkit";

formatPartialPhoneNumber({ text: "020794", country: "GB" });
// "020 794"
```

A whole, valid number is written as `formatPhoneNumber` writes it, unless that would add or drop a digit. When the text has an opening bracket and no closing one, the bracket stays open, so a person can delete backwards through a number.

<br />

<h2 id="finding">🔎 Numbers inside a text</h2>

`findPhoneNumbers` gives each number with its place in the text, so you can turn it into a link. National numbers are found only for the countries you name. An order number can have the same shape as a phone number, so a match without `+` is likely rather than certain.

A number at the start of a longer stretch of figures is found when it stops before a `/`, before a space and a bracket, or before a dash or dot with one or two digits:

- `+44 20 7946 0958/59` gives `+44 20 7946 0958`
- `020 7946 0958 (24 hours)` gives `020 7946 0958`
- `201-555-0123/201-555-0124` gives both numbers

Elsewhere, as in `Room 12 201-555-0123`, a number is found when it starts with `+` or has its area code in brackets, or has a dash or a dot and either a leading `0` or a second dash or dot. That keeps the groups of a card number from matching, and keeps the end of a spaced number from being read as a number of its own.

These figures are not read as a number:

- clock times, such as `10:30`
- dates, such as `2024-01-05`, `2024/01/05`, `05-01-2024`, `05.01.2024`, `05/01/2024` and `12/05` (but not one that stands between other figures)
- amounts, such as `1.299,00`, `30123456,00` and `1,299.50`
- IPv4 addresses

After a `+` only clock times are set apart this way. Other figures, such as a date written with spaces or a range of years, can look like a number. Where a country's numbers vary in length, a figure after a number can also be read as its last digits, as in `030 123456 24 hours` or `030 123456/59` for Germany. A number written like a date, such as `20.12.34` in New Caledonia, is found only after a `+`.

```ts
import { findPhoneNumbers } from "@sgx4u/phone-toolkit";

findPhoneNumbers({ text: "Call +44 20 7946 0958." });
// [{ text: "+44 20 7946 0958", e164: "+442079460958", start: 5, end: 21 }]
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
