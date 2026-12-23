import { describe, expect, it } from "vitest";
import { doBoundingBoxesIntersect } from "./do-bounding-boxes-intersect.js";

const box = (west: number, east: number, south = 0, north = 10) => ({
    south,
    west,
    north,
    east,
});

describe("doBoundingBoxesIntersect", () => {
    it.each([
        ["overlap", box(0, 10), box(5, 15), true],
        ["one inside the other", box(0, 20), box(5, 6), true],
        ["touch", box(0, 10), box(10, 20), true],
        ["apart", box(0, 10), box(11, 20), false],
        ["apart north", box(0, 10), box(0, 10, 11, 20), false],
        ["cross the antimeridian", box(170, -170), box(-175, -160), true],
        ["both cross", box(170, -170), box(175, -175), true],
        ["cross and apart", box(170, -170), box(0, 10), false],
        ["touch at 180", box(170, 180), box(-180, -170), true],
        ["whole world", box(-180, 180), box(170, -170), true],
        ["share a pole", box(0, 1, 80, 90), box(100, 101, 80, 90), true],
    ])("%s", (_, first, second, result) => {
        expect(doBoundingBoxesIntersect({ first, second })).toBe(result);
        expect(doBoundingBoxesIntersect({ first: second, second: first })).toBe(
            result,
        );
    });

    it("refuses a bad box", () => {
        expect(() =>
            doBoundingBoxesIntersect({
                first: box(0, 1),
                second: box(0, 200),
            }),
        ).toThrow("doBoundingBoxesIntersect: second");
    });
});
