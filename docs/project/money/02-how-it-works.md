<div align="center">
<h1 align="center">⚙️ How @sgx4u/money-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Minor units](#minor-units)
- [Rounding](#rounding)
- [Parts that add up](#parts)
- [Text in and out](#text)
- [Loans and returns](#finance)
- [What it leaves out](#left-out)
- [What you can import](#import)

<br />

<h2 id="minor-units">🪙 Minor units</h2>

A money value is `{ amount, currency }`. The amount counts minor units: 1234 is 12.34 US dollars, 1234 yen and 1.234 Kuwaiti dinars. The number of digits comes from a small table of the ISO 4217 currencies that do not have 2, because what `Intl` shows by default differs for some, such as HUF.

```ts
import { fromMajorUnits, toMajorUnits } from "@sgx4u/money-toolkit";

fromMajorUnits({ value: "12.34", currency: "HUF" });
// { amount: 1234, currency: "HUF" }

toMajorUnits({ amount: 5, currency: "KWD" });
// "0.005"
```

Arithmetic on two currencies throws, and so does a result outside the safe integer range.

<br />

<h2 id="rounding">🎯 Rounding</h2>

Factors, rates and unit prices are read as the decimals they are written as. A single result is worked out exactly and rounded once, at the end, with a mode you can name. Where the parts are listed, such as the lines of an invoice or a list of discounts, each is rounded as it is listed, so they add up to the total. Tax is rounded half away from zero by default and conversion half to even.

```ts
import { multiplyMoney } from "@sgx4u/money-toolkit";

multiplyMoney({ money: { amount: 100, currency: "USD" }, factor: "1.005" });
// { amount: 101, currency: "USD" }
```

Interest and loan payments are exact for ordinary plans, such as 100 years of months at a rate with two decimals. Longer ones, or rates with many decimals, are worked out in floating point before the rounding, and a rate of return is a floating-point number that is not rounded.

<br />

<h2 id="parts">🍰 Parts that add up</h2>

A split gives the units left over to the parts that lost the largest fraction. Taking tax out of a price leaves the rest as the net price, and a loan schedule ends at exactly zero.

```ts
import { allocateMoney } from "@sgx4u/money-toolkit";

allocateMoney({
    money: { amount: 10, currency: "USD" },
    ratios: [1, 99],
}).map((part) => part.amount);
// [0, 10]
```

<br />

<h2 id="text">📝 Text in and out</h2>

`formatMoney` shows the digits of the currency, and `parseMoney` reads such text back for the currency you name. A suffix such as `K` or `lakh` is part of the amount; the compact forms of a few locales, such as `bn`, `si` and `sw`, are not read and give `undefined`. A sign or code of another currency gives `undefined`; `$`, `kr` and other shared signs count for every currency that uses them, and text with no sign is read as your currency.

```ts
import { formatMoney, parseMoney } from "@sgx4u/money-toolkit";

formatMoney({ money: { amount: 123450, currency: "USD" } });
// "$1,234.50"

parseMoney({ text: "$1.2K", currency: "USD" });
// { amount: 120000, currency: "USD" }

parseMoney({ text: "€5", currency: "USD" });
// undefined
```

<br />

<h2 id="finance">📈 Loans and returns</h2>

The loan and interest functions give what `PMT` and `FV` of a spreadsheet give, and `calculateInternalRateOfReturn` what `XIRR` gives, as a percentage.

<br />

<h2 id="left-out">🚫 What it leaves out</h2>

Some one-line jobs have no function of their own. Negate or take the size of an amount with `createMoney`. Compare for equality with `compareMoney`. Pick the smallest or largest with `getMin` and `getMax` of the array package. A percentage of an amount is `multiplyMoney` by the rate over 100. Simple interest is principal times rate times years, and the effective yearly rate is `(1 + rate / n) ** n - 1`.

The Indian split of GST into CGST, SGST and IGST is `calculateGst` of the india package.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/money-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/number-toolkit`. The JSDoc above each function documents it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
