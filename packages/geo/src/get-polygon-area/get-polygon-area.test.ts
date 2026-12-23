import { describe, expect, it } from "vitest";
import { getPolygonArea } from "./get-polygon-area.js";

const radius = 6_371_008.8;
const sphere = 4 * Math.PI * radius ** 2;
const ring = (corners: [number, number][]) =>
    corners.map(([latitude, longitude]) => ({ latitude, longitude }));
const square = (west: number, size: number) =>
    ring([
        [0, west],
        [0, west + size],
        [size, west + size],
        [size, west],
    ]);

describe("getPolygonArea", () => {
    it("measures an eighth of the earth", () => {
        const eighth = ring([
            [0, 0],
            [0, 90],
            [90, 0],
        ]);

        expect(getPolygonArea(eighth) / sphere).toBeCloseTo(1 / 8, 6);
        expect(getPolygonArea([...eighth].reverse()) / sphere).toBeCloseTo(
            1 / 8,
            6,
        );
    });

    it("measures a small square, closed or not", () => {
        const side = (radius * Math.PI) / 180 / 100;
        const small = square(10, 0.01);

        expect(getPolygonArea(small) / side ** 2).toBeCloseTo(1, 6);
        expect(getPolygonArea([...small, small[0]!])).toBeCloseTo(
            getPolygonArea(small),
            3,
        );
    });

    it("is the same across the antimeridian", () => {
        expect(getPolygonArea(square(179.5, 1))).toBeCloseTo(
            getPolygonArea(square(0, 1)),
            0,
        );
    });

    it("measures the cap round a pole", () => {
        for (const latitude of [80, -80]) {
            const cap = Array.from({ length: 3600 }, (_, index) => ({
                latitude,
                longitude: index / 10 - 180,
            }));
            const exact =
                2 *
                Math.PI *
                radius ** 2 *
                (1 - Math.sin((80 * Math.PI) / 180));

            expect(getPolygonArea(cap) / exact).toBeCloseTo(1, 4);
        }
    });

    it("takes holes off and adds polygons", () => {
        const outline = square(0, 2);
        const hole = square(0.5, 1);
        const whole = getPolygonArea(outline) - getPolygonArea(hole);

        expect(getPolygonArea([outline, hole])).toBeCloseTo(whole, 3);
        expect(getPolygonArea([[outline, hole], [hole]])).toBeCloseTo(
            getPolygonArea(outline),
            3,
        );
    });

    it("is 0 for no area", () => {
        expect(getPolygonArea([])).toBe(0);
        expect(getPolygonArea([[]])).toBe(0);
        expect(getPolygonArea(square(0, 1).slice(0, 2))).toBe(0);
    });

    it("refuses a bad corner", () => {
        expect(() => getPolygonArea(ring([[91, 0]]))).toThrow(
            "getPolygonArea: polygon[0].latitude",
        );
    });

    it("skips an empty polygon wherever it is", () => {
        const corners = square(0, 1);

        expect(getPolygonArea([[], [corners]])).toBe(getPolygonArea(corners));
        expect(getPolygonArea([[], []])).toBe(0);
    });
});
