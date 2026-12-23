<div align="center">
<h1 align="center">💰 What @sgx4u/money-toolkit Is 💰</h1>

<h3 align="center">Adds, splits, taxes, discounts, converts, formats and parses money as exact integers of minor units, with loan, interest and rate of return calculations.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/money-toolkit` is a set of 32 functions for the money work of an app. An amount is a whole number of minor units, so no cent is lost to floating point. It never changes what you give it, and it says clearly when an argument is wrong.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Keep prices as `{ amount, currency }` and read decimals such as `"19.99"` into them
- Add, multiply, compare and total them
- Split a bill or a payout so that the parts add up
- Add tax or take it out, one rate or several, and total the lines of an invoice
- Price usage by tiers and take discounts off
- Convert with your own exchange rate, write an amount for a locale and read it back
- Work out a loan payment and its schedule, compound interest and the yearly return of a portfolio

It does not fetch exchange rates, keep accounts, talk to payment providers or know the tax rules of a country. It does not work with amounts of any precision: the limit is the safe integer range, about 90 trillion dollars. An amount in words is `spellCurrency` of the language package, and checking a currency code is the validate package's work.

The [Functions section of the package README](../../../packages/money/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
