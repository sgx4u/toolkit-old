<div align="center">
<h1 align="center">📏 What @sgx4u/unit-toolkit Is 📏</h1>

<h3 align="center">Converts units of length, area, volume, mass, temperature, speed, pressure, energy, power and fuel use, and splits one measure into several units.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/unit-toolkit` is 2 functions for the measures an app shows. `convertUnit` turns a measure into another unit, and `splitUnit` writes it in several units. It never changes what you give it, it never throws, and its one dependency is `@sgx4u/number-toolkit`.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Show a temperature in °C or °F
- Show a height in feet and inches, or a weight in stone and pounds
- Turn recipe amounts between cups, spoons, ounces and millilitres
- Give a carrier a parcel in pounds and inches
- Turn miles per gallon into litres per 100 km

<br />

<h2 id="what-it-leaves-out">✂️ What it leaves out</h2>

Money, time zones and durations of the calendar are other subjects, and [`@sgx4u/date-time-toolkit`](../date-time/README.md) has durations. Data sizes are `formatBytes` and `parseBytes` of [`@sgx4u/number-toolkit`](../number/README.md). It does not write a measure as text, which `Intl.NumberFormat` does, or read one from text, and you cannot define your own units.

The [Functions section of the package README](../../../packages/unit/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
