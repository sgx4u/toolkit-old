---
id: money
type: module
code: [packages/money/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">💰 Money 💰</h1>

<h3 align="center">Exact money arithmetic in minor units: split, tax, discount, convert and format.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    </p>
</div>

<br />

> [!NOTE]
> **32 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/money`](../../../project/money/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers add, split, tax, discount and convert money without losing or creating a single minor unit, and format the result for any locale.

1. A money value is `{ amount, currency }` with `amount` a safe integer of minor units; `createMoney` and `isMoney` make and check one, `fromMajorUnits` reads `"12.34"` in USD as 1234 and `toMajorUnits` gives the exact decimal string back.
2. The number of minor digits is that of ISO 4217: 0 for JPY, 2 for USD, INR and HUF, 3 for KWD. `getCurrencyExponent` gives it.
3. `addMoney`, `subtractMoney`, `multiplyMoney`, `divideMoney`, `sumMoney`, `sumMoneyByCurrency` and `compareMoney` do arithmetic. Arithmetic on two currencies throws, and a result outside the safe integer range throws instead of rounding.
4. `allocateMoney` and `splitMoneyEvenly` return parts that always sum to the input exactly, giving the remainder to the largest fractions, as `allocateByWeights` of `number` does.
5. `addTax`, `extractTax`, `addTaxes` and `extractTaxes` work out one or several taxes, compound ones included. `applyDiscount`, `applyDiscounts`, `roundToCashIncrement`, `sumLineItems` (with the tax of each rate) and `calculateTieredAmount` (graduated or volume) price a sale.
6. Each rounds with a named rounding mode: half-even by default for conversion (`convertMoney`), half-up for the rest. A single result is rounded once, at the end; a line amount, a discount or a tax that is reported on its own is rounded as it is reported.
7. A rate is in percent everywhere: 18 is 18%.
8. `formatMoney`, `formatMoneyCompact` and `formatMoneyRange` write amounts for a locale with the ISO digits, and `parseMoney` reads such text back, or gives `undefined`, also for a mark of another currency. Compact amounts are read too, except the compact forms of a few locales, which give `undefined`, as do the amounts of `tok`.
9. `calculateCompoundInterest`, `calculateLoanPayment`, `createAmortizationSchedule` and `calculateInternalRateOfReturn` cover interest, loans and the yearly return of dated cash flows.

**Out of scope:** exchange rates, which the caller supplies; accounting ledgers, payment providers, the tax rules of a country, decimals of any precision; an amount in words, which is `spellCurrency` of the [`language`](../language/README.md) package; checking a currency code, which is the [`validate`](../validate/README.md) package's; the split of Indian GST into CGST, SGST and IGST, which is `calculateGst` of the [`india`](../india/README.md) package. No function of its own for a negated or absolute amount, equality, a shared currency, the smallest or largest of a list, a percentage of an amount, simple interest or an effective rate: each is one short expression.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/money/package.json      name @sgx4u/money-toolkit, one export ".", scripts
packages/money/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/money/src/types/        the money, discount, tax and currency display types
packages/money/src/data/         the minor digits of the currencies that do not have 2, and the currency marks Intl may not write
packages/money/src/utils/        exact decimals, money checks, tax, discount, loan and format helpers
packages/money/src/input-sweep.test.ts     every export called with awkward values on frozen input
packages/money/src/hostile-input.test.ts   the text readers with very long and odd input
packages/money/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
```

One entry point, `@sgx4u/money-toolkit`, with tree-shakeable named exports that take their options on each call, and one dependency, `@sgx4u/number-toolkit`.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No floating-point money: every amount is a safe integer of minor units, and every function checks it.
- Round with a named mode, only where an amount is reported: a single result once, at the end, and each reported line amount, discount and tax as it is listed, so the listed parts add up to the total. Never round a value that is only a step towards one amount.
- Parsing, rounding and splitting come from the [`number`](../number/README.md) package. A product or quotient is kept as an exact `bigint` fraction until `number` rounds it.
- Minor digits come from the table in `src/data/currency-exponents.data.ts`: the ISO 4217 currencies whose digits are not 2, with its source and check date. `formatMoney` and its siblings pass them to `Intl`, whose own defaults differ for some currencies and change between versions.
- A wrong argument throws a `RangeError` named after the function; only `parseMoney` gives `undefined`, for text it cannot read exactly.
- A rate is in percent.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ money/D-001 · Money is a plain `{ amount, currency }` with a safe-integer amount in minor units</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** Money can be stored as a float, a decimal string, a `bigint` or an integer of minor units. Floats lose cents, and the value has to pass through JSON, a database and a form.

**Decision.** A money value is a plain object `{ amount, currency }`. `amount` is a safe integer of minor units, and every function throws when a result leaves that range.

**Options.**

- **Safe-integer minor units** — chosen: exact, JSON-safe, and the form payment providers and databases use.
- **`bigint` minor units** — rejected: it does not survive `JSON.stringify`.
- **A decimal string or a decimal library** — rejected: a dependency or hand-written arithmetic for a range no app amount reaches.

**Consequences.**

- The largest amount is about 90 trillion major units of a two-digit currency. Beyond that the functions throw.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Where does the Indian GST split (CGST, SGST, IGST) live?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: in the [`india`](../india/README.md) package, as `calculateGst`.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on  | Status  |
| ------------------------------------------------------------------------------------------------- | ----------- | ------- |
| [money/T-001](./T-001-create-the-package.md): Create the money package with values and arithmetic | —           | ✅ done |
| [money/T-002](./T-002-splitting-tax-and-discount.md): Add splitting, tax and discounts            | money/T-001 | ✅ done |
| [money/T-003](./T-003-converting-and-formatting.md): Add converting, formatting and parsing       | money/T-001 | ✅ done |
| [money/T-004](./T-004-finance.md): Add interest and loan calculations                             | money/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: [`project/money`](../../../project/money/README.md)
