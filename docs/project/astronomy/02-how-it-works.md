<div align="center">
<h1 align="center">⚙️ How @sgx4u/astronomy-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [A place and a day](#place-and-day)
- [When the sun does not set](#polar)
- [The moon](#moon)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="place-and-day">📍 A place and a day</h2>

Give the latitude and longitude in degrees, north and east positive, and the time zone of the place.

```ts
import { getSunTimes } from "@sgx4u/astronomy-toolkit";

getSunTimes({
    date: "2024-03-20T12:00:00Z",
    location: { latitude: 0, longitude: 0 },
    timeZone: "UTC",
})?.sunrise;
// Date 2024-03-20T06:04:01.924Z
```

<br />

<h2 id="polar">❄️ When the sun does not set</h2>

At the north pole in June there is no sunrise. The field is absent, and solar noon is still there. `getSunPosition` at solar noon tells the midnight sun from the polar night: its `altitude` is above -0.833° or below it.

```ts
import { getSunTimes } from "@sgx4u/astronomy-toolkit";

getSunTimes({
    date: "2024-06-21T12:00:00Z",
    location: { latitude: 90, longitude: 0 },
    timeZone: "UTC",
})?.sunrise;
// undefined
```

<br />

<h2 id="moon">🌕 The moon</h2>

`getMoonPhase` says how far the moon is through its cycle, how much of the disc is lit, and the name of the phase. `getNextMoonPhase` finds the instant of the next one. Pass `result.date` back as `date` to get the one after it.

```ts
import { getNextMoonPhase } from "@sgx4u/astronomy-toolkit";

const full = getNextMoonPhase({
    date: "2026-01-01T00:00:00Z",
    phase: "full-moon",
});
full?.date; // Date 2026-01-03T10:04:30.867Z
```

Format the instant in the time zone of the reader: the same full moon falls on different days in Tokyo and in New York.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/astronomy-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/date-time-toolkit`, and only the functions used from it reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
