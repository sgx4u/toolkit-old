import { getBoundingBoxAround } from "../get-bounding-box-around/get-bounding-box-around.js";
import { assertLength, readCoordinate } from "../utils/assert.util.js";
import { getBoxWidth } from "../utils/box.util.js";
import {
    getGridSize,
    readCellIndex,
    writeCell,
} from "../utils/geohash.util.js";
import type { BoundingBoxType } from "../types/geo.type.js";
import type {
    GeohashRangeType,
    GetGeohashRangesArgumentsType,
} from "./get-geohash-ranges.type.js";

/** The longest geohash a range uses, the default of `encodeGeohash`. */
const longestRange = 9;

/** The most cells one search is covered with. */
const mostCells = 16;

/**
 * Gives the ranges of geohash text to query so that a circle is covered, for a
 * "near me" search in a database that only has a sorted index.
 *
 * Run one query per range for `start <= geohash <= end` and join the results.
 * Store geohashes of 9 characters or more, as {@link encodeGeohash} writes by
 * default. The ranges cover more than the circle, so keep only the results
 * within the radius. Cells that follow each other are joined into one range.
 * A circle over the antimeridian or round a pole is covered too.
 *
 * @throws {RangeError} When the centre is not a coordinate or `radius` is not
 * a finite number of 0 or more.
 * @example
 * getGeohashRanges({ center: { latitude: 48.8584, longitude: 2.2945 }, radius: 1, unit: "kilometers" }) // [{ start: "u09tg", end: "u09tg~" }, { start: "u09tu", end: "u09tu~" }, { start: "u09w5", end: "u09w5~" }, { start: "u09wh", end: "u09wh~" }]
 * @see {@link sortByDistance} Keeps the results within the radius.
 * @see {@link getBoundingBoxAround} Gives the box of the same circle.
 */
export function getGeohashRanges({
    center,
    radius,
    unit = "meters",
}: GetGeohashRangesArgumentsType): GeohashRangeType[] {
    const functionName = "getGeohashRanges";
    const point = readCoordinate(center, {
        functionName,
        argument: "center",
    });
    assertLength(radius, { functionName, argument: "radius" });
    const box = getBoundingBoxAround({ center: point, radius, unit });

    return joinCells(coverBox(box));
}

/** The geohashes of the smallest cells of which few enough hold the box. */
function coverBox(box: BoundingBoxType): string[] {
    for (let length = longestRange; ; length -= 1) {
        const { columns, rows } = getGridSize(length);
        const left = Math.floor(((box.west + 180) / 360) * columns);
        const right = Math.floor(
            ((box.west + getBoxWidth(box) + 180) / 360) * columns,
        );
        const bottom = Math.floor(((box.south + 90) / 180) * rows);
        const top = Math.floor(((box.north + 90) / 180) * rows);
        const width = Math.min(columns, right - left + 1);
        const height = Math.min(rows - 1, top) - Math.min(rows - 1, bottom) + 1;
        if (width * height > mostCells && length > 1) continue;
        const across = new Set(
            Array.from({ length: width }, (_, step) => (left + step) % columns),
        );
        // A place on the antimeridian is written on either side of it.
        const reachesAntimeridian =
            box.west > box.east ||
            Math.abs(box.west) === 180 ||
            Math.abs(box.east) === 180;
        if (reachesAntimeridian) across.add(0).add(columns - 1);

        return [...across].flatMap((x) =>
            Array.from({ length: height }, (_, step) =>
                writeCell({
                    x,
                    y: Math.min(rows - 1, bottom) + step,
                    length,
                }),
            ),
        );
    }
}

/** Sorts the cells and joins those that follow each other into one range. */
function joinCells(cells: string[]): GeohashRangeType[] {
    const ranges: GeohashRangeType[] = [];
    let previous = Number.NaN;
    for (const cell of cells.sort()) {
        const index = readCellIndex(cell);
        const range = ranges.at(-1);
        if (range && index === previous + 1) range.end = `${cell}~`;
        else ranges.push({ start: cell, end: `${cell}~` });
        previous = index;
    }

    return ranges;
}
