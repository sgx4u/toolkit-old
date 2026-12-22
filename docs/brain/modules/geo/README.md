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
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/geo` does not exist. This page is the plan for `@sgx4u/geo-toolkit`: what it must do, its 40 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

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

Callers measure and compare places on the earth: how far, in which direction, inside which area, which one is nearest, and how to store a point or a path compactly.

1. `getDistance` returns the great-circle distance by the haversine formula, and with `accurate: true` the ellipsoid distance, within the tolerance of published reference pairs.
2. `getBearing`, `getDestinationPoint` and `getMidpoint` agree: travelling the distance along the bearing arrives at the destination.
3. Every function is correct across the antimeridian and at the poles. A latitude outside -90 to 90 is a clear error, never a wrong distance.
4. `isPointInPolygon` handles holes and points on an edge, and `getBoundingBox` returns the smallest box, also for points on both sides of the antimeridian.
5. `findNearest`, `sortByDistance` and `filterWithinRadius` work on any items through a `getCoordinate` function.
6. The geohash and polyline functions come back to the same point within their precision and match the reference encodings.
7. `parseCoordinate` reads decimal degrees and degrees-minutes-seconds with hemisphere letters, and `formatCoordinate` writes both.

**Out of scope:** geocoding, routing, map rendering, finding the time zone of a place, projections other than Web Mercator tiles, borders and other geographic data; checking a `latitude, longitude` text, which is `isLatLong` of the [`validate`](../validate/README.md) package.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

40 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="coordinates-and-units">🔹 Coordinates and units</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export               | What it does                                                                |
| -------------------- | --------------------------------------------------------------------------- |
| `isValidLatitude`    | True from -90 to 90.                                                        |
| `isValidLongitude`   | True from -180 to 180.                                                      |
| `isValidCoordinate`  | True for a well-formed `{ latitude, longitude }`.                           |
| `normalizeLongitude` | Wraps a longitude into -180 to 180.                                         |
| `parseCoordinate`    | Reads decimal or degrees-minutes-seconds text.                              |
| `formatCoordinate`   | Writes a coordinate as decimal or degrees-minutes-seconds.                  |
| `convertDistance`    | Converts between metres, kilometres, miles, nautical miles, feet and yards. |

<h3 id="distance-and-direction">🔹 Distance and direction</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                 | What it does                                                            |
| ---------------------- | ----------------------------------------------------------------------- |
| `getDistance`          | Returns the distance between two points; options `unit` and `accurate`. |
| `getBearing`           | Returns the initial compass bearing from one point to another.          |
| `getCompassDirection`  | Returns the compass point of a bearing, such as `NNE`.                  |
| `getDestinationPoint`  | Returns the point reached from a start, a bearing and a distance.       |
| `getMidpoint`          | Returns the halfway point on the great circle.                          |
| `getIntermediatePoint` | Returns the point a fraction of the way along.                          |
| `getPathLength`        | Returns the total length of a list of points.                           |
| `getSpeed`             | Returns the speed between two timed points.                             |

<h3 id="areas">🔹 Areas</h3>

Built by [T-002](./T-002-areas-and-search.md).

| Export                 | What it does                                          |
| ---------------------- | ----------------------------------------------------- |
| `getBoundingBox`       | Returns the smallest box around points.               |
| `getBoundingBoxAround` | Returns the box around a centre and a radius.         |
| `isInBoundingBox`      | True when a point is inside a box.                    |
| `expandBoundingBox`    | Grows a box by a distance.                            |
| `getCenter`            | Returns the centre of a list of points.               |
| `getPolygonArea`       | Returns the area of a polygon on the sphere.          |
| `isPointInPolygon`     | True when a point is inside a polygon, with holes.    |
| `isPointInCircle`      | True when a point is within a radius of a centre.     |
| `getDistanceToLine`    | Returns the shortest distance from a point to a path. |

<h3 id="search">🔹 Search</h3>

Built by [T-002](./T-002-areas-and-search.md).

| Export               | What it does                                                     |
| -------------------- | ---------------------------------------------------------------- |
| `findNearest`        | Returns the nearest item to a point, with its distance.          |
| `sortByDistance`     | Sorts items by distance from a point.                            |
| `filterWithinRadius` | Keeps the items within a radius.                                 |
| `clusterCoordinates` | Groups nearby points on a grid, for map markers.                 |
| `simplifyPath`       | Removes points from a path within a tolerance (Douglas-Peucker). |

<h3 id="encoding">🔹 Encoding</h3>

Built by [T-003](./T-003-encoding.md).

| Export                | What it does                                                    |
| --------------------- | --------------------------------------------------------------- |
| `encodeGeohash`       | Writes a point as a geohash of a chosen length.                 |
| `decodeGeohash`       | Returns the centre and the box of a geohash.                    |
| `getGeohashNeighbors` | Returns the eight geohashes around one.                         |
| `encodePolyline`      | Writes a path in the encoded polyline format.                   |
| `decodePolyline`      | Reads an encoded polyline.                                      |
| `toGeoJsonPoint`      | Writes a point as a GeoJSON geometry.                           |
| `toGeoJsonLineString` | Writes a path as a GeoJSON geometry.                            |
| `toGeoJsonPolygon`    | Writes a polygon as a GeoJSON geometry, with the right winding. |
| `fromGeoJsonGeometry` | Reads the coordinates of a GeoJSON point, line or polygon.      |
| `coordinateToTile`    | Returns the map tile of a point at a zoom level.                |
| `tileToBoundingBox`   | Returns the box a map tile covers.                              |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/geo/    not created yet; geo/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/geo-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- A coordinate is `{ latitude, longitude }` in degrees. GeoJSON order, longitude first, appears only in the GeoJSON functions.
- Distances are metres unless a `unit` is given. The earth radius is the mean radius, 6,371,008.8 m.
- Every function is tested at the poles and across the antimeridian.
- `toRadians` and `toDegrees` come from the [`number`](../number/README.md) package.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ geo/D-001 · Coordinates are `{ latitude, longitude }` in degrees, and distances are metres</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** Libraries disagree on the order of a coordinate pair: GeoJSON writes longitude first, most map SDKs latitude first. A swapped pair is a silent bug.

**Decision.** Every function takes and returns `{ latitude, longitude }` in degrees. Tuples appear only at the GeoJSON boundary. Distances are in metres by default, with a `unit` option.

**Options.**

- **Named fields** — preferred: the order cannot be swapped, and the shape matches the browser's geolocation data.
- **`[longitude, latitude]` tuples** — a caller who thinks latitude first gets wrong answers with no error.
- **Both** — a tuple is ambiguous, so the function would have to guess.

**Consequences.**

- A caller with GeoJSON data converts with `fromGeoJsonGeometry` first.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Does the first version include the ellipsoid distance?** Raised 2026-12-23. Default applied: yes, behind `accurate: true`; the default stays haversine.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on | Status   |
| ------------------------------------------------------------------------------------------------- | ---------- | -------- |
| [geo/T-001](./T-001-create-the-package.md): Create the geo package with coordinates and distances | —          | 🟢 ready |
| [geo/T-002](./T-002-areas-and-search.md): Add areas and search by distance                        | geo/T-001  | ⬜ todo  |
| [geo/T-003](./T-003-encoding.md): Add geohash, polyline, GeoJSON and map tiles                    | geo/T-001  | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; geo/T-001 writes `docs/project/geo/`
