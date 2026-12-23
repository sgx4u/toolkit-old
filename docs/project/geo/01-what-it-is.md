<div align="center">
<h1 align="center">🌍 What @sgx4u/geo-toolkit Is 🌍</h1>

<h3 align="center">Measures distances and areas on the earth, finds the nearest place, and encodes points and paths.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/geo-toolkit` is a set of 36 functions for places on the earth. It never changes what you give it, needs no server and no map data, and depends only on `@sgx4u/number-toolkit`.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Show "2.4 km away" and sort shops by distance
- Ask a database for the places near a user, with geohash ranges
- Check that an address is inside a delivery zone
- Snap a driver to the route and show how much of it is left
- Fit a map to its markers, and group markers that overlap
- Send a route as an encoded polyline, or places as GeoJSON
- Open a place in Google Maps, Apple Maps or OpenStreetMap

The [Functions section of the package README](../../../packages/geo/README.md#functions) lists every function.

<br />

<h2 id="leaves-out">🚫 What it leaves out</h2>

- Geocoding, routing, map drawing, time zones, borders and other geographic data
- Projections other than the Web Mercator tiles
- Converting a length from one unit to another, which is `convertUnit` of [`unit`](../unit/README.md)
- Overlap, union and buffer of polygons, which is the work of a GIS library such as Turf
- Plus codes, GPX files, reading a place out of a pasted map link, and the zoom or tile list for a box
- One-line helpers: a circle test is `getDistance(...) <= radius`, a speed is the distance divided by the time, a single latitude or longitude is checked with `isInRange` of [`number`](../number/README.md), and a GeoJSON point or line is one short expression
- Checking a `latitude, longitude` text without reading it, which is `isLatLong` of [`validate`](../validate/README.md)

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
