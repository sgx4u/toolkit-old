<div align="center">
<h1 align="center">⚙️ @sgx4u/astronomy-toolkit ⚙️</h1>

<h3 align="center">Sunrise, sunset, twilight and the position of the sun for a place, and the phases of the Moon.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/astronomy-toolkit/v1/packages/astronomy/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/astronomy-toolkit` is 5 functions about the sky: when the sun rises and sets at a place on a day, where it is at an instant, which phase the moon is in and when the next one is. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends only on [`@sgx4u/date-time-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/date-time#readme), which reads dates and time zones.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/astronomy-toolkit       # pnpm
npm install @sgx4u/astronomy-toolkit    # npm
yarn add @sgx4u/astronomy-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    getMoonPhase,
    getNextMoonPhase,
    getSunPosition,
    getSunTimes,
} from "@sgx4u/astronomy-toolkit";

getSunTimes({
    date: "2024-06-21T12:00:00Z",
    location: { latitude: 40.7, longitude: -74 },
    timeZone: "America/New_York",
});
// {
//     solarNoon: Date 2024-06-21T16:57:58.186Z,
//     sunrise: Date 2024-06-21T09:25:08.422Z,
//     sunset: Date 2024-06-22T00:30:46.966Z,
//     civilDawn: Date 2024-06-21T08:51:43.092Z,
//     civilDusk: Date 2024-06-22T01:04:12.079Z,
// }

getSunPosition({
    date: "2024-06-21T17:00:00Z",
    location: { latitude: 40.7, longitude: -74 },
});
// { altitude: 72.7, azimuth: 181.6 } (rounded)

getMoonPhase("2000-01-13T18:14:00.000Z");
// { fraction: 0.222, illumination: 0.413, name: "first-quarter" } (rounded)

getNextMoonPhase({ date: "2026-08-13T00:00:00Z" });
// { name: "first-quarter", date: Date 2026-08-20T02:48:46.124Z }
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **Results are instants.** A sun time is a `Date`. Format it in the time zone of the place.
- **The day is local.** `date` with `timeZone` names a day at the place, and the times are those of that day.
- **Good for people, not for science.** Sunrise is within about a minute between 65° south and 65° north. A moon phase is within about ten minutes between 1900 and 2100.
- **Without an answer you get `undefined`.** A date that is not real, a coordinate out of range or an unknown time zone gives `undefined`. In polar day or night `sunrise` and `sunset` are absent, and the altitude of the sun at solar noon tells which it is.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/astronomy-toolkit/v1/packages/astronomy/FUNCTIONS.md) lists all 5 in one table; `pnpm functions` writes it and these lines.

<h3 id="sun">Sun</h3>

Get the times of a day, or where the sun is at an instant.

- [`getSunTimes`](https://github.com/sgx4u/toolkit/blob/release/astronomy-toolkit/v1/packages/astronomy/src/get-sun-times/get-sun-times.ts) — Returns sunrise, sunset, solar noon, and civil twilight for one day.
- [`getSunTimesAtAltitude`](https://github.com/sgx4u/toolkit/blob/release/astronomy-toolkit/v1/packages/astronomy/src/get-sun-times-at-altitude/get-sun-times-at-altitude.ts) — Returns when the sun passes an altitude in the morning and in the evening of one day.
- [`getSunPosition`](https://github.com/sgx4u/toolkit/blob/release/astronomy-toolkit/v1/packages/astronomy/src/get-sun-position/get-sun-position.ts) — Returns the height and the compass direction of the sun at an instant.

<h3 id="moon">Moon</h3>

Get the phase at an instant, or the instant of a phase.

- [`getMoonPhase`](https://github.com/sgx4u/toolkit/blob/release/astronomy-toolkit/v1/packages/astronomy/src/get-moon-phase/get-moon-phase.ts) — Returns the moon phase at an instant.
- [`getNextMoonPhase`](https://github.com/sgx4u/toolkit/blob/release/astronomy-toolkit/v1/packages/astronomy/src/get-next-moon-phase/get-next-moon-phase.ts) — Returns the next new moon, first quarter, full moon or last quarter after an instant.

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
