import { getIntermediatePoint } from "../get-intermediate-point/get-intermediate-point.js";
import { readCoordinate } from "../utils/assert.util.js";
import type { CoordinateType } from "../types/geo.type.js";
import type { GetMidpointArgumentsType } from "./get-midpoint.type.js";

/**
 * Gives the place halfway along the great circle between two places.
 *
 * It is not the average of the two coordinates, which is wrong across the
 * antimeridian and far from the equator.
 *
 * @throws {RangeError} When a latitude is not from -90 to 90 or a longitude is
 * not finite.
 * @example
 * getMidpoint({ from: { latitude: -17, longitude: 178 }, to: { latitude: -14, longitude: -172 } }) // { latitude: -15.556342386418715, longitude: -176.96359755731916 }
 * @see {@link getIntermediatePoint} Gives any share of the way.
 * @see {@link getCenter} Gives the centre of many places.
 */
export function getMidpoint({
    from,
    to,
}: GetMidpointArgumentsType): CoordinateType {
    const functionName = "getMidpoint";

    return getIntermediatePoint({
        from: readCoordinate(from, { functionName, argument: "from" }),
        to: readCoordinate(to, { functionName, argument: "to" }),
        fraction: 0.5,
    });
}
