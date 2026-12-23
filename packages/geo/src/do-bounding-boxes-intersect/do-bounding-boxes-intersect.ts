import { assertBoundingBox } from "../utils/assert.util.js";
import { getBoxWidth } from "../utils/box.util.js";
import type { DoBoundingBoxesIntersectArgumentsType } from "./do-bounding-boxes-intersect.type.js";

/**
 * Tells whether two boxes share a place, so that an area, a tile or a route
 * can be seen in a map view.
 *
 * Touching counts. Either box may cross the antimeridian, and two boxes that
 * reach the same pole share it.
 *
 * @throws {RangeError} When a box has a side out of range or `south` above
 * `north`.
 * @example
 * doBoundingBoxesIntersect({ first: { south: -10, west: 170, north: 10, east: -170 }, second: { south: 0, west: -175, north: 5, east: -160 } }) // true
 * @see {@link isInBoundingBox} Tests one place.
 */
export function doBoundingBoxesIntersect({
    first,
    second,
}: DoBoundingBoxesIntersectArgumentsType): boolean {
    const functionName = "doBoundingBoxesIntersect";
    assertBoundingBox(first, { functionName, argument: "first" });
    assertBoundingBox(second, { functionName, argument: "second" });
    if (first.south > second.north || second.south > first.north) return false;
    const sharesPole =
        (first.north === 90 && second.north === 90) ||
        (first.south === -90 && second.south === -90);
    // Two arcs of a circle meet when one starts on the other.
    return (
        sharesPole ||
        getEastward(first.west, second.west) <= getBoxWidth(first) ||
        getEastward(second.west, first.west) <= getBoxWidth(second)
    );
}

/** How many degrees eastward lead from one longitude to another. */
function getEastward(from: number, to: number): number {
    return (((to - from) % 360) + 360) % 360;
}
