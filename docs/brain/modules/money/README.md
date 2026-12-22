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
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/money` does not exist. This page is the plan for `@sgx4u/money-toolkit`: what it must do, its 36 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Planned exports](#planned-exports)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers add, split, tax, discount and convert money without losing or creating a single minor unit, and format the result for any locale.

1. A money value is `{ amount, currency }` with `amount` a safe integer of minor units; `fromMajorUnits` reads `"12.34"` in USD as 1234 and `toMajorUnits` gives the exact decimal string back.
2. The number of minor digits comes from the currency: 0 for JPY, 2 for USD and INR, 3 for KWD.
3. Arithmetic on two currencies throws, and a result outside the safe integer range throws instead of rounding.
4. `allocateMoney` and `splitMoneyEvenly` return parts that always sum to the input exactly, giving the remainder to the first parts.
5. `multiplyMoney`, `addTax`, `extractTax`, `applyDiscount` and `convertMoney` round once, at the end, with a named rounding mode: half-even by default for conversion, half-up for tax.
6. `formatMoney` writes the amount for a locale, and `parseMoney` reads such text back.

**Out of scope:** exchange rates, which the caller supplies; accounting ledgers, payment providers, the tax rules of a country, decimals of any precision; an amount in words, which is `spellCurrency` of the [`language`](../language/README.md) package; checking a currency code, which is the [`validate`](../validate/README.md) package's.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

36 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="creating-and-reading">🔹 Creating and reading</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                | What it does                                                          |
| --------------------- | --------------------------------------------------------------------- |
| `createMoney`         | Creates a money value from minor units and a currency code.           |
| `fromMajorUnits`      | Creates a money value from a decimal string or number of major units. |
| `toMajorUnits`        | Returns the exact decimal string of a money value.                    |
| `isMoney`             | Type guard for a well-formed money value.                             |
| `getCurrencyExponent` | Returns the number of minor digits of a currency.                     |

<h3 id="arithmetic-and-comparing">🔹 Arithmetic and comparing</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export             | What it does                                 |
| ------------------ | -------------------------------------------- |
| `addMoney`         | Adds two money values of one currency.       |
| `subtractMoney`    | Subtracts one from another.                  |
| `multiplyMoney`    | Multiplies by a factor with a rounding mode. |
| `divideMoney`      | Divides by a number with a rounding mode.    |
| `negateMoney`      | Flips the sign.                              |
| `getAbsoluteMoney` | Removes the sign.                            |
| `sumMoney`         | Adds a list of money values.                 |
| `compareMoney`     | Returns -1, 0 or 1, for sorting.             |
| `isEqualMoney`     | True for the same amount and currency.       |
| `isSameCurrency`   | True when all values share a currency.       |
| `getMinimumMoney`  | Returns the smallest of a list.              |
| `getMaximumMoney`  | Returns the largest of a list.               |

<h3 id="splitting-tax-and-discount">🔹 Splitting, tax and discount</h3>

Built by [T-002](./T-002-splitting-tax-and-discount.md).

| Export                 | What it does                                                          |
| ---------------------- | --------------------------------------------------------------------- |
| `allocateMoney`        | Splits by ratios so the parts sum to the whole.                       |
| `splitMoneyEvenly`     | Splits into `count` parts that differ by at most one minor unit.      |
| `getPercentageOfMoney` | Returns a percentage of an amount.                                    |
| `addTax`               | Returns `{ net, tax, gross }` for a net amount and a rate.            |
| `extractTax`           | Returns `{ net, tax, gross }` for a tax-inclusive amount and a rate.  |
| `applyDiscount`        | Subtracts a percentage or a fixed amount, never below zero.           |
| `applyDiscounts`       | Applies several discounts in order and reports each one's amount.     |
| `roundToCashIncrement` | Rounds to the smallest coin, such as 0.05 or 1.                       |
| `sumLineItems`         | Returns subtotal, discount, tax and total for a list of priced lines. |

<h3 id="converting-and-formatting">🔹 Converting and formatting</h3>

Built by [T-003](./T-003-converting-and-formatting.md).

| Export               | What it does                                                      |
| -------------------- | ----------------------------------------------------------------- |
| `convertMoney`       | Converts to another currency with a given rate and rounding mode. |
| `formatMoney`        | Writes a money value for a locale, with symbol, code or name.     |
| `formatMoneyCompact` | Writes a short form such as `$1.2K`.                              |
| `formatMoneyRange`   | Writes a range of two amounts.                                    |
| `parseMoney`         | Reads formatted text for a locale into a money value.             |

<h3 id="finance">🔹 Finance</h3>

Built by [T-004](./T-004-finance.md).

| Export                       | What it does                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------- |
| `calculateSimpleInterest`    | Returns the interest on a principal over a time at a rate.                      |
| `calculateCompoundInterest`  | Returns the future value with compounding and optional regular deposits.        |
| `calculateLoanPayment`       | Returns the fixed payment of a loan (EMI).                                      |
| `createAmortizationSchedule` | Returns each payment's interest, principal and balance, ending at exactly zero. |
| `calculateEffectiveRate`     | Returns the effective annual rate of a nominal rate.                            |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/money/    not created yet; money/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/money-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No floating-point money: every amount is a safe integer of minor units, and every function checks it.
- Round once, at the end of a calculation, with a named mode. Never round between steps.
- Parsing, rounding and splitting come from the [`number`](../number/README.md) package.
- Minor digits come from `Intl.NumberFormat`, so the package has no currency table.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ money/D-001 · Money is a plain `{ amount, currency }` with a safe-integer amount in minor units</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** Money can be stored as a float, a decimal string, a `bigint` or an integer of minor units. Floats lose cents, and the value has to pass through JSON, a database and a form.

**Decision.** A money value is a plain object `{ amount, currency }`. `amount` is a safe integer of minor units, and every function throws when a result leaves that range.

**Options.**

- **Safe-integer minor units** — preferred: exact, JSON-safe, and the form payment providers and databases use.
- **`bigint` minor units** — it does not survive `JSON.stringify`.
- **A decimal string or a decimal library** — a dependency or hand-written arithmetic for a range no app amount reaches.

**Consequences.**

- The largest amount is about 90 trillion major units of a two-digit currency. Beyond that the functions throw.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Where does the Indian GST split (CGST, SGST, IGST) live?** Raised 2026-12-23. Default applied: in the [`india`](../india/README.md) package, as a later task there that uses this package.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on  | Status   |
| ------------------------------------------------------------------------------------------------- | ----------- | -------- |
| [money/T-001](./T-001-create-the-package.md): Create the money package with values and arithmetic | —           | 🟢 ready |
| [money/T-002](./T-002-splitting-tax-and-discount.md): Add splitting, tax and discounts            | money/T-001 | ⬜ todo  |
| [money/T-003](./T-003-converting-and-formatting.md): Add converting, formatting and parsing       | money/T-001 | ⬜ todo  |
| [money/T-004](./T-004-finance.md): Add interest and loan calculations                             | money/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; money/T-001 writes `docs/project/money/`
