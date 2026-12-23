<div align="center">
<h1 align="center">⚙️ How @sgx4u/geo-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Coordinates](#coordinates)
- [Sphere and ellipsoid](#earth)
- [The antimeridian and the poles](#edges)
- [Polygons](#polygons)
- [Searching a database](#geohash)
- [Errors and unreadable input](#errors)
- [What you can import](#import)

<br />

<h2 id="coordinates">📌 Coordinates</h2>

A place is `{ latitude, longitude }` in degrees, so the two cannot be swapped by mistake. GeoJSON writes longitude first; only the GeoJSON functions use that order. Distances are meters unless you give a `unit`. A unit has the name `Intl.NumberFormat` uses, such as `"kilometer"` or `"mile"`, so it goes straight into it. The one `Intl` does not know is `"nautical-mile"`.

```ts
import { fromGeoJsonGeometry, parseCoordinate } from "@sgx4u/geo-toolkit";

fromGeoJsonGeometry({ type: "Point", coordinates: [2.2945, 48.8584] });
// { type: "Point", coordinates: { latitude: 48.8584, longitude: 2.2945 } }

parseCoordinate("33°52′S 151°12′E");
// { latitude: -33.86666666666667, longitude: 151.2 }
```

<br />

<h2 id="earth">🌐 Sphere and ellipsoid</h2>

The earth is slightly flat at the poles. By default the functions treat it as a sphere of the mean radius, 6,371,008.8 m, which is off by at most about 0.6% and is fast. `getDistance` and `getPathLength` take `accurate: true` to measure on the WGS 84 ellipsoid by Karney's method, to a few millimeters, for opposite places too.

```ts
import { getDistance } from "@sgx4u/geo-toolkit";

const from = { latitude: 0, longitude: 0 };
const to = { latitude: 0, longitude: 1 };

getDistance({ from, to });
// 111195.08023353289

getDistance({ from, to, accurate: true });
// 111319.49079327357
```

<br />

<h2 id="edges">🧭 The antimeridian and the poles</h2>

Every function works across the 180th meridian. A box that crosses it has `west` greater than `east`, as in GeoJSON.

```ts
import { getBoundingBox } from "@sgx4u/geo-toolkit";

getBoundingBox([
    { latitude: -17, longitude: 178 },
    { latitude: -14, longitude: -172 },
]);
// { south: -17, west: 178, north: -14, east: -172 }
```

At a pole every longitude is the same place. A box that reaches a pole from a radius spans every longitude.

<br />

<h2 id="polygons">🔷 Polygons</h2>

A polygon is a ring of corners, a list of rings (the outline and then its holes), or a list of such polygons. A ring may repeat its first corner or not, and may run either way. `isPointInPolygon` reads its edges as straight lines in latitude and longitude, as GeoJSON and map libraries do, and counts an edge as inside. `getPolygonArea` measures with great-circle edges. Each edge takes the shorter way round the earth, so an edge longer than half a turn needs a corner in between. A ring that goes all the way round holds the north pole when the mean latitude of its corners is 0 or more, and the south pole otherwise.

`toGeoJsonPolygon` closes the rings and winds them as RFC 7946 asks. It does not cut a polygon at the antimeridian.

<br />

<h2 id="geohash">🔎 Searching a database</h2>

Store the geohash of each place, then ask for the ranges that cover a circle and query each.

```ts
import { encodeGeohash, getGeohashRanges } from "@sgx4u/geo-toolkit";

encodeGeohash({ coordinate: { latitude: 48.8584, longitude: 2.2945 } });
// "u09tunquc"

getGeohashRanges({
    center: { latitude: 48.8584, longitude: 2.2945 },
    radius: 1,
    unit: "kilometer",
});
// [
//     { start: "u09tg", end: "u09tgzzzzzzzzzzzzzzz" },
//     { start: "u09tu", end: "u09tuzzzzzzzzzzzzzzz" },
//     { start: "u09w5", end: "u09w5zzzzzzzzzzzzzzz" },
//     { start: "u09wh", end: "u09whzzzzzzzzzzzzzzz" },
// ]
```

The ranges cover more than the circle, so filter the results with `sortByDistance` and `maximumDistance`.

<br />

<h2 id="errors">❓ Errors and unreadable input</h2>

An argument that would give a wrong result throws a `RangeError`, such as `getDistance: to.latitude must be from -90 to 90, received 91`. A longitude outside -180 to 180 is wrapped, but a side of a box is not: it throws. A distance past either end of a path, infinity too, is held at that end. Text and data from outside are different: `parseCoordinate`, `decodeGeohash`, `getGeohashNeighbors`, `decodePolyline` and `fromGeoJsonGeometry` give `undefined` for input they cannot read. No function changes its input.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/geo-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
