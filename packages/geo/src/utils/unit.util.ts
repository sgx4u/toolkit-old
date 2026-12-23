import type { DistanceUnitType } from "../types/geo.type.js";

/** How many meters one of each unit is. */
const metersPerUnit: Record<DistanceUnitType, number> = {
    meters: 1,
    kilometers: 1000,
    miles: 1609.344,
    nauticalMiles: 1852,
    feet: 0.3048,
    yards: 0.9144,
};

/** Writes a length given in `unit` as meters. */
export function toMeters(distance: number, unit: DistanceUnitType): number {
    return distance * metersPerUnit[unit];
}

/** Writes a length given in meters in `unit`. */
export function fromMeters(meters: number, unit: DistanceUnitType): number {
    return meters / metersPerUnit[unit];
}
