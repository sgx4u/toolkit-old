import { readCoordinate } from "../utils/assert.util.js";
import { flattenRing, readPolygons } from "../utils/polygon.util.js";
import type { CoordinateType } from "../types/geo.type.js";
import type { IsPointInPolygonArgumentsType } from "./is-point-in-polygon.type.js";

/** How close to an edge, in degrees, still counts as on it: about 0.1 mm. */
const edgeTolerance = 1e-9;

/** Where a place lies against one ring. */
type PlaceType = "inside" | "edge" | "outside";

/**
 * Tells whether a place is inside a polygon, such as a delivery zone.
 *
 * A place on an edge or a corner is inside, on the edge of a hole too. Edges
 * are straight lines in latitude and longitude, as GeoJSON and map libraries
 * read them, and each takes the shorter way round, so a polygon may cross the
 * antimeridian. A ring that goes all the way round holds the pole on the side
 * of most of its corners.
 *
 * @throws {RangeError} When the place or a corner is not a coordinate.
 * @example
 * isPointInPolygon({ coordinate: { latitude: 5, longitude: 5 }, polygon: [{ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 10 }, { latitude: 10, longitude: 0 }] }) // true
 * @see {@link fromGeoJsonGeometry} Reads a polygon from GeoJSON.
 * @see {@link isInBoundingBox} Tests a box.
 */
export function isPointInPolygon({
    coordinate,
    polygon,
}: IsPointInPolygonArgumentsType): boolean {
    const functionName = "isPointInPolygon";
    const point = readCoordinate(coordinate, {
        functionName,
        argument: "coordinate",
    });

    return readPolygons(polygon, functionName).some(
        ([outline = [], ...holes]) => {
            const place = locate(point, outline);
            if (place !== "inside") return place === "edge";

            return holes.every((hole) => locate(point, hole) !== "inside");
        },
    );
}

/** Places a point against a ring by counting the edges east of it. */
function locate(point: CoordinateType, ring: CoordinateType[]): PlaceType {
    const { corners, pole } = flattenRing(ring);
    if (corners.length === 0) return "outside";
    if (Math.abs(point.latitude) === 90) {
        if (pole === point.latitude) return "inside";

        return corners.some((corner) => corner.y === point.latitude)
            ? "edge"
            : "outside";
    }
    let lowest = Infinity;
    let highest = -Infinity;
    for (const { x } of corners) {
        lowest = Math.min(lowest, x);
        highest = Math.max(highest, x);
    }
    const y = point.latitude;
    // The corners run on past ±180, so the point is tried a turn either way.
    for (
        let x =
            point.longitude +
            360 * Math.ceil((lowest - point.longitude - edgeTolerance) / 360);
        x <= highest + edgeTolerance;
        x += 360
    ) {
        let isInside = false;
        let start = corners.at(-1)!;
        for (const end of corners) {
            if (isOnEdge({ x, y }, start, end)) return "edge";
            if (
                start.y > y !== end.y > y &&
                x <
                    start.x +
                        ((y - start.y) * (end.x - start.x)) / (end.y - start.y)
            ) {
                isInside = !isInside;
            }
            start = end;
        }
        if (isInside) return "inside";
    }

    return "outside";
}

/** Tells whether a point is on the straight line between two corners. */
function isOnEdge(
    { x, y }: { x: number; y: number },
    start: { x: number; y: number },
    end: { x: number; y: number },
): boolean {
    const width = end.x - start.x;
    const height = end.y - start.y;
    const lengthSquared = width * width + height * height;
    const share =
        lengthSquared === 0
            ? 0
            : Math.min(
                  1,
                  Math.max(
                      0,
                      ((x - start.x) * width + (y - start.y) * height) /
                          lengthSquared,
                  ),
              );

    return (
        Math.hypot(x - start.x - share * width, y - start.y - share * height) <=
        edgeTolerance
    );
}
