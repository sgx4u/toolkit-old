<div align="center">
<h1 align="center">⚙️ How @sgx4u/number-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed](#contract)
- [Decimals as you wrote them](#decimals)
- [The same text, two numbers](#locale)
- [Short numbers, sums and ranges](#text)
- [Sharing without losing a cent](#sharing)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed</h2>

No function changes a value you pass in. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call. `allocateByWeights` throws a `RangeError` for a total that is not a safe integer, and for weights that are negative or cannot share the total. Nothing else throws.

<br />

<h2 id="decimals">🔢 Decimals as you wrote them</h2>

A number is stored in binary, so `0.1 + 0.2` is not quite `0.3`. The precise, rounding and percentage functions start from the decimal text of each number instead.

```ts
import { addPrecise, roundNumber } from "@sgx4u/number-toolkit";

addPrecise({ first: 0.1, second: 0.2 });
// 0.3

roundNumber({ value: 1.005, precision: 2 });
// 1.01
```

<br />

<h2 id="locale">🌍 The same text, two numbers</h2>

A comma is a decimal sign in Germany and groups digits in the United States. Say which one the text uses.

```ts
import { parseLocaleNumber } from "@sgx4u/number-toolkit";

parseLocaleNumber({ text: "1,234", locale: "en" });
// 1234

parseLocaleNumber({ text: "1,234", locale: "de" });
// 1.234
```

Some places write money with other separators than plain numbers, and `parseCurrency` follows what they write for money. It gives `undefined` when the money separators read a decimal and the plain ones read a group, unless the currency has three decimals.

```ts
import { parseCurrency } from "@sgx4u/number-toolkit";

parseCurrency({ text: "JP¥1,235", locale: "en-DE" });
// 1235

parseCurrency({ text: "€1.234", locale: "en-BE" });
// undefined
```

Digit groups are checked, so `parseLocaleNumber({ text: "1,50", locale: "en" })` is `undefined` and not 150.

<br />

<h2 id="text">✍️ Short numbers, sums and ranges</h2>

Text that cannot be read gives `undefined`. `evaluateExpression` reads arithmetic only, so text from a person or a model is never run as code.

```ts
import {
    evaluateExpression,
    getNiceTicks,
    mergeRanges,
    parseCompactNumber,
    parseNumberRanges,
} from "@sgx4u/number-toolkit";

parseCompactNumber("2.5 lakh");
// 250000

evaluateExpression({ expression: "price * 1.18", variables: { price: 1200 } });
// 1416

parseNumberRanges("1-3, 4");
// [{ start: 1, end: 3 }, { start: 4, end: 4 }]

mergeRanges({
    ranges: [
        { start: 1, end: 3 },
        { start: 4, end: 4 },
    ],
    maximumGap: 1,
});
// [{ start: 1, end: 4 }]

getNiceTicks({ start: 3, end: 97 });
// [0, 20, 40, 60, 80, 100]
```

<br />

<h2 id="sharing">🪙 Sharing without losing a cent</h2>

Three equal parts of 100 are not whole. Each part gets its whole share, and the units left over go to the largest remainders.

```ts
import { allocateByWeights } from "@sgx4u/number-toolkit";

allocateByWeights({ total: 100, weights: [1, 1, 1] });
// [34, 33, 33]

allocateByWeights({ total: 5, weights: [1, 2, 3] });
// [1, 2, 2]
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/number-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
