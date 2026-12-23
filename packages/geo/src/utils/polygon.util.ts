import type { CoordinateType, PolygonType } from "../types/geo.type.js";
import { readPath } from "./assert.util.js";
import { getShortestTurn } from "./sphere.util.js";

/**
 * A ring laid flat, with `x` as longitude and `y` as latitude. A ring round a
 * pole ends in three corners that close it: its first corner one turn on, then
 * the pole under that and under the first corner.
 */
export type FlatRingType = {
    /** Corners whose longitudes run on past ±180 instead of jumping. */
    corners: { x: number; y: number }[];
    /** 90 or -90 when the ring goes round that pole. */
    pole: number | undefined;
};

/**
 * Reads any of the polygon shapes as a list of polygons, each a list of rings,
 * with every corner checked.
 *
 * @throws {RangeError} When a corner is not a coordinate.
 */
export function readPolygons(
    polygon: PolygonType,
    functionName: string,
): CoordinateType[][][] {
    const argument = "polygon";
    const [first] = polygon;
    if (first === undefined) return [];
    if (!Array.isArray(first)) {
        return [
            [readPath(polygon as CoordinateType[], { functionName, argument })],
        ];
    }
    const [inner] = first;
    const polygons = Array.isArray(inner)
        ? (polygon as CoordinateType[][][])
        : [polygon as CoordinateType[][]];

    return polygons.map((rings) =>
        rings.map((ring) => readPath(ring, { functionName, argument })),
    );
}

/**
 * Lays a ring flat, taking the shorter way round for each edge. A ring round a
 * pole gets two extra corners at that pole, the one the mean latitude of its
 * corners leans to, so that it closes.
 */
export function flattenRing(ring: CoordinateType[]): FlatRingType {
    const corners: { x: number; y: number }[] = [];
    let x = ring[0]?.longitude ?? 0;
    let previous = x;
    let latitudeSum = 0;
    for (const { latitude, longitude } of ring) {
        x += getShortestTurn(longitude - previous);
        previous = longitude;
        latitudeSum += latitude;
        corners.push({ x, y: latitude });
    }
    const [start] = corners;
    if (!start) return { corners, pole: undefined };
    const last = x + getShortestTurn(start.x - previous);
    if (Math.abs(last - start.x) < 180) return { corners, pole: undefined };
    // Exactly whole turns on, so that the two ends meet on one meridian.
    const end = start.x + 360 * Math.round((last - start.x) / 360);
    const pole = latitudeSum >= 0 ? 90 : -90;
    corners.push({ x: end, y: start.y });
    corners.push({ x: end, y: pole }, { x: start.x, y: pole });

    return { corners, pole };
}
