<div align="center">
<h1 align="center">⚙️ How @sgx4u/unit-toolkit Works ⚙️</h1>

<h3 align="center">Names, factors and rounding, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Unit names](#names)
- [US and imperial](#us-and-imperial)
- [Where the factors come from](#factors)
- [Decimal results](#decimals)
- [Splitting a measure](#splitting)
- [When there is no answer](#no-answer)

<br />

<h2 id="names">🏷️ Unit names</h2>

A unit has the name `Intl.NumberFormat` uses, where it has one, so you can format a result at once. Other units have a name in the same style. The types list every name, one type for each kind of measure.

```ts
import { convertUnit } from "@sgx4u/unit-toolkit";

const miles = convertUnit({ value: 100, from: "kilometer", to: "mile" });

new Intl.NumberFormat("en", {
    style: "unit",
    unit: "mile",
    maximumFractionDigits: 1,
}).format(miles!);
// "62.1 mi"
```

`Intl` knows fewer units than this package: it has `"mile-per-hour"` and `"stone"`, but not `"kelvin"`, `"square-meter"` or `"tonne"`, and it throws a `RangeError` for those.

<br />

<h2 id="us-and-imperial">🇺🇸 US and imperial</h2>

A US gallon is about 3.8 litres and an imperial one about 4.5. `"gallon"` and `"fluid-ounce"` are the US ones, as in `Intl`. The other US volumes end in `-us` (`"pint-us"`, `"cup-us"`), and every imperial one ends in `-imperial` (`"pint-imperial"`). For mass, `"tonne"` is 1000 kg, `"ton-us"` is 2000 lb and `"ton-imperial"` is 2240 lb.

<br />

<h2 id="factors">📐 Where the factors come from</h2>

Every factor is the definition of the unit, not a rounded table value.

- **Length, area and mass:** the international yard (0.9144 m) and pound (0.45359237 kg) agreement of 1959, as listed in [NIST SP 811](https://www.nist.gov/pml/special-publication-811) appendix B. The nautical mile is 1852 m. An acre is the international one, not the US survey acre.
- **US volumes:** the gallon of 231 cubic inches, and its parts, as in NIST Handbook 44 appendix C.
- **Imperial volumes:** the gallon of 4.54609 L of the UK Units of Measurement Regulations 1995.
- **Speed:** from the lengths above; a knot is a nautical mile an hour.
- **Pressure:** NIST SP 811. A psi is a pound of force at standard gravity (9.80665 m/s²) on a square inch. Millimetres and inches of mercury are the conventional ones (13595.1 kg/m³).
- **Energy and power:** NIST SP 811. A calorie is the thermochemical one (4.184 J), a Btu the International Table one, and a horsepower is 550 foot pounds-force a second.
- **Temperature:** the SI definition of the degree Celsius (K − 273.15), and Fahrenheit as 9/5 of it plus 32.

<br />

<h2 id="decimals">🔢 Decimal results</h2>

Plain JavaScript gives `36.6 * 9 / 5 + 32` as `97.88000000000001`. The package works in decimal, so `convertUnit` gives `97.88`. It does not round, and a result can be off in its last digit or two. When one unit is a short decimal number of the other, as 640 acres are a square mile, the value is multiplied or divided by that number once, so 207.3 square miles is `132672` acres.

Fuel use runs both ways: more miles per gallon is less litres per 100 km. `convertUnit` turns one into the other, and 0 has no answer where it would divide by it.

<br />

<h2 id="splitting">✂️ Splitting a measure</h2>

`splitUnit` rounds the smallest unit first and then fills the larger ones, so 182.6 cm is 6 ft 0 in, never 5 ft 12 in.

```ts
import { splitUnit } from "@sgx4u/unit-toolkit";

splitUnit({ value: 182.6, from: "centimeter", into: ["foot", "inch"] });
// [{ unit: "foot", value: 6 }, { unit: "inch", value: 0 }]
```

Each larger unit in `into` has to be a whole number, 2 or more, of the next smaller one, as a foot is 12 inches and a stone is 14 pounds. A mile is not a whole number of kilometers, so no parts in the two could add up to the measure with the kilometers staying below a mile. `splitUnit` gives `undefined` for such units, and for two units of the same size, such as millibar and hectopascal.

Parts come largest first, zeros included, and a negative measure gives no part above 0. Temperature and fuel use cannot be split, because their amounts do not add up.

<br />

<h2 id="no-answer">❓ When there is no answer</h2>

The types refuse two kinds of measure, so `from: "kilogram", to: "meter"` does not compile. At run time the call gives `undefined`, and so does a value that is not finite or too large.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
