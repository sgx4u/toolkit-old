import { wrapNumber } from "@sgx4u/number-toolkit";
import type {
    CompassDirectionType,
    GetCompassDirectionArgumentsType,
} from "./get-compass-direction.type.js";

/** The sixteen directions, clockwise from north. */
const directions: CompassDirectionType[] = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
];

/**
 * Names the compass direction nearest to a bearing, such as `NNE`.
 *
 * A bearing halfway between two directions takes the next one clockwise.
 *
 * @throws {RangeError} When `bearing` is not finite or `points` is not 4, 8 or
 * 16.
 * @example
 * getCompassDirection({ bearing: 20 }) // "NNE"
 * getCompassDirection({ bearing: 20, points: 4 }) // "N"
 * @see {@link getBearing} Gives the bearing between two places.
 */
export function getCompassDirection({
    bearing,
    points = 16,
}: GetCompassDirectionArgumentsType): CompassDirectionType {
    if (!Number.isFinite(bearing)) {
        throw new RangeError(
            `getCompassDirection: bearing must be a finite number, received ${String(bearing)}`,
        );
    }
    if (points !== 4 && points !== 8 && points !== 16) {
        throw new RangeError(
            `getCompassDirection: points must be 4, 8 or 16, received ${String(points)}`,
        );
    }
    const turned = wrapNumber({
        value: bearing,
        lower: 0,
        upper: 360,
    }) as number;
    const step = Math.round(turned / (360 / points)) % points;

    return directions[step * (16 / points)]!;
}
