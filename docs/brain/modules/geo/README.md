---
id: geo
type: module
code: [packages/geo/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🌍 Geo 🌍</h1>

<h3 align="center">Measures distances and areas on the earth, finds the nearest place, and encodes points and paths.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **36 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/geo`](../../../project/geo/README.md).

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

Callers measure and compare places on the earth: how far, in which direction, inside which area, which one is nearest, and how to store a point or a path compactly.

1. `getDistance` returns the great-circle distance by the haversine formula, and with `accurate: true` the ellipsoid distance, within the tolerance of published reference pairs. `getPathLength` adds it up along a path.
2. `getBearing`, `getDestinationPoint` and `getMidpoint` agree: travelling the distance along the bearing arrives at the destination. `getIntermediatePoint` gives any share of the way and `getCompassDirection` names a bearing.
3. Every function is correct across the antimeridian and at the poles. A latitude outside -90 to 90 is a clear error, never a wrong distance.
4. `isPointInPolygon` handles holes and points on an edge, and `getBoundingBox` returns the smallest box, also for points on both sides of the antimeridian. `getBoundingBoxAround`, `expandBoundingBox`, `isInBoundingBox`, `doBoundingBoxesIntersect`, `getCenter` and `getPolygonArea` work on the same areas.
5. `findNearest` and `sortByDistance` work on any items through a `getCoordinate` function, and `sortByDistance` keeps only the items within a `maximumDistance` when one is given. `clusterCoordinates` groups them for map markers.
6. The geohash and polyline functions come back to the same point within their precision and match the reference encodings. `getGeohashRanges` gives the database ranges that cover a circle.
7. `parseCoordinate` reads decimal degrees and degrees-minutes-seconds with hemisphere letters, and `formatCoordinate` writes both.
8. A route is worked on with `getNearestPointOnPath`, `getPointAlongPath` and `simplifyPath`.
9. `toGeoJsonPolygon` and `toGeoJsonFeatureCollection` write GeoJSON, `fromGeoJsonGeometry` reads points, lines, polygons and multi polygons, `coordinateToTile` and `tileToBoundingBox` number map tiles, and `createMapLink` opens a place in a map service.
10. `isValidCoordinate` checks a value from outside.
11. One entry point, `@sgx4u/geo-toolkit`, with tree-shakeable named exports that take their options on each call.

**Out of scope:** geocoding, routing, map rendering, finding the time zone of a place, projections other than Web Mercator tiles, converting a length between units, which is `convertUnit` of the [`unit`](../unit/README.md) package, borders and other geographic data; polygon overlap, union and buffer; plus codes, GPX files, reading a map link, and the zoom or tile list of a box; checking a `latitude, longitude` text, which is `isLatLong` of the [`validate`](../validate/README.md) package. One-line helpers are left out: a single latitude or longitude is `isInRange` and a wrapped longitude `wrapNumber` of [`number`](../number/README.md), a circle test is `getDistance(...) <= radius`, a filter by radius is `maximumDistance`, a speed is a division, and a GeoJSON point or line is one expression.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/geo/package.json      name @sgx4u/geo-toolkit, one export ".", scripts
packages/geo/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/geo/src/types/        the coordinate, box, unit, polygon and GeoJSON types the functions share
packages/geo/src/utils/        argument checks and the sphere, ellipsoid, polygon, geohash and Mercator math
packages/geo/src/constants/    the radius and flattening of the earth
packages/geo/src/input-sweep.test.ts     every export called with awkward values on frozen input
packages/geo/src/hostile-input.test.ts   every reader of outside text finishes a long input in time
packages/geo/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/geo/README.md         what it is, install, usage, conventions and the list of exports
```

The one runtime dependency is [`number`](../number/README.md).

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- A coordinate is `{ latitude, longitude }` in degrees. GeoJSON order, longitude first, appears only in the GeoJSON shapes.
- Distances are meters unless a `unit` is given. A unit has the name `Intl.NumberFormat` uses with `style: "unit"`: `"meter"`, `"kilometer"`, `"mile"`, `"foot"`, `"yard"`, and `"nautical-mile"` in the same style, which `Intl` does not know. The earth radius is the mean radius, 6,371,008.8 m.
- A box is `{ south, west, north, east }`. A box over the antimeridian has `west` greater than `east`.
- A latitude outside -90 to 90, a value that is not finite or a length below 0 throws a `RangeError`, `<function>: <argument> must be <requirement>, received <value>`. A longitude outside -180 to 180 is wrapped, except in a box. The distance of `getPointAlongPath` is instead held to the ends of the path.
- A reader of text or GeoJSON from outside gives `undefined` for what it cannot read.
- The edges of a polygon test are straight lines in latitude and longitude; areas and paths use great-circle arcs. Every edge takes the shorter way round.
- The ellipsoid distance uses Karney's method with a bracketed root search, so it ends for opposite places.
- Every function that takes a place is tested at the poles and across the antimeridian.
- `toRadians`, `toDegrees` and `wrapNumber` come from the [`number`](../number/README.md) package.
- Every export has one ordinary argument in `src/input-sweep.test.ts`.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ geo/D-001 · Coordinates are `{ latitude, longitude }` in degrees, and distances are metres</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** Libraries disagree on the order of a coordinate pair: GeoJSON writes longitude first, most map SDKs latitude first. A swapped pair is a silent bug.

**Decision.** Every function takes and returns `{ latitude, longitude }` in degrees. Tuples appear only at the GeoJSON boundary. Distances are in metres by default, with a `unit` option that takes the names `Intl.NumberFormat` uses, and `"nautical-mile"`.

**Options.**

- **Named fields** — chosen: the order cannot be swapped, and the shape matches the browser's geolocation data.
- **`[longitude, latitude]` tuples** — rejected: a caller who thinks latitude first gets wrong answers with no error.
- **Both** — rejected: a tuple is ambiguous, so the function would have to guess.

**Consequences.**

- A caller with GeoJSON data converts with `fromGeoJsonGeometry` first.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Does the first version include the ellipsoid distance?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: yes, behind `accurate: true` by Karney's method; the default stays haversine.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on | Status  |
| ------------------------------------------------------------------------------------------------- | ---------- | ------- |
| [geo/T-001](./T-001-create-the-package.md): Create the geo package with coordinates and distances | —          | ✅ done |
| [geo/T-002](./T-002-areas-and-search.md): Add areas and search by distance                        | geo/T-001  | ✅ done |
| [geo/T-003](./T-003-encoding.md): Add geohash, polyline, GeoJSON and map tiles                    | geo/T-001  | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/geo`](../../../project/geo/README.md) that describe this module
