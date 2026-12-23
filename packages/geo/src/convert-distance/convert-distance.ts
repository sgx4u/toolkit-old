import { fromMeters, toMeters } from "../utils/unit.util.js";
import type { ConvertDistanceArgumentsType } from "./convert-distance.type.js";

/**
 * Converts a length between meters, kilometers, miles, nautical miles, feet
 * and yards.
 *
 * The mile is the international mile of 1609.344 meters and the nautical mile
 * is 1852 meters. The result is not rounded.
 *
 * @throws {RangeError} When `distance` is not a finite number.
 * @example
 * convertDistance({ distance: 5, from: "kilometers", to: "miles" }) // 3.1068559611866697
 * @see {@link getDistance} Measures a distance in any of these units.
 */
export function convertDistance({
    distance,
    from,
    to,
}: ConvertDistanceArgumentsType): number {
    if (!Number.isFinite(distance)) {
        throw new RangeError(
            `convertDistance: distance must be a finite number, received ${String(distance)}`,
        );
    }

    return fromMeters(toMeters(distance, from), to);
}
