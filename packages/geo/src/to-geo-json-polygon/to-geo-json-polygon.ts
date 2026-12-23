import { flattenRing, readPolygons } from "../utils/polygon.util.js";
import type {
    GeoJsonPolygonType,
    GeoJsonPositionType,
} from "../types/geo-json.type.js";
import type { CoordinateType, PolygonType } from "../types/geo.type.js";

/**
 * Writes a polygon as a GeoJSON geometry that follows RFC 7946.
 *
 * Positions are `[longitude, latitude]`. Every ring is closed, the outline
 * runs counterclockwise and each hole clockwise, whatever way they were given.
 * A list of polygons gives a `MultiPolygon`. A polygon over the antimeridian is
 * not cut in two.
 *
 * @throws {RangeError} When a corner is not a coordinate, there is no ring, or
 * a ring has fewer than three different corners.
 * @example
 * toGeoJsonPolygon([{ latitude: 0, longitude: 0 }, { latitude: 1, longitude: 0 }, { latitude: 0, longitude: 1 }]) // { type: "Polygon", coordinates: [[[0, 0], [1, 0], [0, 1], [0, 0]]] }
 * @see {@link fromGeoJsonGeometry} Reads a geometry back.
 * @see {@link toGeoJsonFeatureCollection} Writes places with their data.
 */
export function toGeoJsonPolygon(polygon: PolygonType): GeoJsonPolygonType {
    const polygons = readPolygons(polygon, "toGeoJsonPolygon");
    const written = polygons.map((rings) => {
        if (rings.length === 0) throwNoRing();

        return rings.map((ring, index) => writeRing(ring, index === 0));
    });
    const [first] = written;
    if (!first) throwNoRing();
    const [corner] = polygon;
    const isList = Array.isArray(corner) && Array.isArray(corner[0]);

    return isList
        ? { type: "MultiPolygon", coordinates: written }
        : { type: "Polygon", coordinates: first };
}

/** Refuses a polygon that has no outline. */
function throwNoRing(): never {
    throw new RangeError(
        "toGeoJsonPolygon: polygon must be at least one ring of corners, received none",
    );
}

/** Closes one ring and turns it the way an outline or a hole must run. */
function writeRing(
    ring: CoordinateType[],
    isOutline: boolean,
): GeoJsonPositionType[] {
    const positions = ring.map(
        ({ latitude, longitude }): GeoJsonPositionType => [longitude, latitude],
    );
    const different = new Set(positions.map((position) => position.join()));
    if (different.size < 3) {
        throw new RangeError(
            `toGeoJsonPolygon: polygon must be rings of at least 3 different corners, received ${different.size}`,
        );
    }
    const first = positions[0]!;
    const last = positions.at(-1)!;
    if (first[0] !== last[0] || first[1] !== last[1]) {
        positions.push([first[0], first[1]]);
    }

    return isCounterclockwise(ring) === isOutline
        ? positions
        : positions.reverse();
}

/** Tells the way a ring runs from the sign of its flat area. */
function isCounterclockwise(ring: CoordinateType[]): boolean {
    const { corners } = flattenRing(ring);
    const origin = corners[0]!;
    let doubled = 0;
    let previous = corners.at(-1)!;
    for (const corner of corners) {
        doubled +=
            (previous.x - origin.x) * (corner.y - origin.y) -
            (corner.x - origin.x) * (previous.y - origin.y);
        previous = corner;
    }

    return doubled > 0;
}
