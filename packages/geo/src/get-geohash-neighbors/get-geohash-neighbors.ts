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
    const { columns, rows } = getGridSize(cell.length);
    const east = (cell.x + 1) % columns;
    const west = (cell.x - 1 + columns) % columns;
    const at = (x: number, y: number): string =>
        writeCell({ x, y, length: cell.length });
    const north = cell.y + 1 < rows ? cell.y + 1 : undefined;
    const south = cell.y > 0 ? cell.y - 1 : undefined;

    return {
        north: north === undefined ? undefined : at(cell.x, north),
        northEast: north === undefined ? undefined : at(east, north),
        east: at(east, cell.y),
        southEast: south === undefined ? undefined : at(east, south),
        south: south === undefined ? undefined : at(cell.x, south),
        southWest: south === undefined ? undefined : at(west, south),
        west: at(west, cell.y),
        northWest: north === undefined ? undefined : at(west, north),
    };
}
