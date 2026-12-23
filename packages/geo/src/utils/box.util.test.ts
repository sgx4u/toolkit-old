import { describe, expect, it } from "vitest";
import { getBoxWidth, growBox } from "./box.util.js";

const box = { south: 0, west: 170, north: 0, east: -170 };

describe("boxes", () => {
    it("measure across the antimeridian", () => {
        expect(getBoxWidth(box)).toBe(20);
    });

    it("cover every longitude when grown to a pole or round the world", () => {
        const degree = Math.PI / 180;

        expect(growBox(box, { angle: 91 * degree, widestLatitude: 0 })).toEqual(
            { south: -90, west: -180, north: 90, east: 180 },
        );
        expect(
            growBox(
                { south: 0, west: -175, north: 0, east: 175 },
                { angle: 6 * degree, widestLatitude: 0 },
            ),
        ).toMatchObject({ west: -180, east: 180 });
    });

    it("write an eastern side on the antimeridian as 180", () => {
        const grown = growBox(
            { south: 0, west: 160, north: 0, east: 170 },
            { angle: (10 * Math.PI) / 180, widestLatitude: 0 },
        );

        expect(grown.east).toBeCloseTo(180, 9);
    });
});
