import { getGridSize, readCell, writeCell } from "../utils/geohash.util.js";
import type { GeohashNeighborsType } from "./get-geohash-neighbors.type.js";

/**
 * Gives the eight geohashes around a geohash, of the same length.
 *
 * East and west wrap over the antimeridian. A cell at a pole has no cells
 * beyond it. Text that is not a geohash of up to 20 characters gives
 * `undefined`.
 *
 * @example
 * getGeohashNeighbors("ezs42") // { north: "ezs48", northEast: "ezs49", east: "ezs43", southEast: "ezs41", south: "ezs40", southWest: "ezefp", west: "ezefr", northWest: "ezefx" }
 * @see {@link encodeGeohash} Writes the geohash of a place.
 */
export function getGeohashNeighbors(
    geohash: string,
): GeohashNeighborsType | undefined {
    const cell = readCell(geohash);
    if (!cell) return undefined;
    const { length } = cell;
    const { columns, rows } = getGridSize(length);
    const east = (cell.x + 1) % columns;
    const west = (cell.x - 1 + columns) % columns;
    const north = cell.y + 1 < rows ? cell.y + 1 : undefined;
    const south = cell.y > 0 ? cell.y - 1 : undefined;

    return {
        north:
            north === undefined
                ? undefined
                : writeCell({ x: cell.x, y: north, length }),
        northEast:
            north === undefined
                ? undefined
                : writeCell({ x: east, y: north, length }),
        east: writeCell({ x: east, y: cell.y, length }),
        southEast:
            south === undefined
                ? undefined
                : writeCell({ x: east, y: south, length }),
        south:
            south === undefined
                ? undefined
                : writeCell({ x: cell.x, y: south, length }),
        southWest:
            south === undefined
                ? undefined
                : writeCell({ x: west, y: south, length }),
        west: writeCell({ x: west, y: cell.y, length }),
        northWest:
            north === undefined
                ? undefined
                : writeCell({ x: west, y: north, length }),
    };
}
