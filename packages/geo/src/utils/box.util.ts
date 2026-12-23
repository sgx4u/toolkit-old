import type { BoundingBoxType } from "../types/geo.type.js";
import { readDegrees, readRadians } from "./sphere.util.js";
import { wrapLongitude } from "./assert.util.js";

/** How many degrees of longitude a box spans, from 0 to 360. */
export function getBoxWidth({ west, east }: BoundingBoxType): number {
    return east >= west ? east - west : east - west + 360;
}

/** Tells whether a box has a place on the meridian of 180 and -180. */
export function reachesAntimeridian({ west, east }: BoundingBoxType): boolean {
    return west > east || Math.abs(west) === 180 || Math.abs(east) === 180;
}

/**
 * Builds the box that holds every place within `angle` radians of the given
 * latitudes and longitudes: the latitudes grow by the angle, and the
 * longitudes by the most a circle of that size reaches at `widestLatitude`.
 */
export function growBox(
    box: BoundingBoxType,
    { angle, widestLatitude }: { angle: number; widestLatitude: number },
): BoundingBoxType {
    const degrees = readDegrees(angle);
    const south = box.south - degrees;
    const north = box.north + degrees;
    const everywhere = {
        south: Math.max(-90, south),
        west: -180,
        north: Math.min(90, north),
        east: 180,
    };
    if (south <= -90 || north >= 90) return everywhere;
    const ratio = Math.sin(angle) / Math.cos(readRadians(widestLatitude));
    const reach = readDegrees(Math.asin(Math.min(1, ratio)));
    if (getBoxWidth(box) + 2 * reach >= 360) return everywhere;
    const west = wrapLongitude(box.west - reach);
    const east = wrapLongitude(box.east + reach);

    return {
        south,
        west,
        north,
        // An eastern side on the antimeridian is 180, not -180, unless the
        // western side is there too and the box is one meridian.
        east: east === -180 && west !== -180 ? 180 : east,
    };
}
