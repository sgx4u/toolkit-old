import { describe, expect, it } from "vitest";
import { isPointInPolygon } from "./is-point-in-polygon.js";

const at = (latitude: number, longitude: number) => ({ latitude, longitude });
const square = (west: number, size: number, south = 0) => [
    at(south, west),
    at(south, west + size),
    at(south + size, west + size),
    at(south + size, west),
];
const outline = square(0, 10);
const hole = square(4, 2, 4);

describe("isPointInPolygon", () => {
    it.each([
        ["in the middle", at(2, 2), true],
        ["outside", at(2, 11), false],
        ["below", at(-1, 5), false],
        ["on an edge", at(0, 5), true],
        ["on a corner", at(10, 10), true],
        ["in the hole", at(5, 5), false],
        ["on the edge of the hole", at(4, 5), true],
    ])("answers for a point %s", (_, coordinate, result) => {
        expect(isPointInPolygon({ coordinate, polygon: [outline, hole] })).toBe(
            result,
        );
    });

    it("works across the antimeridian", () => {
        const polygon = [at(0, 170), at(0, -170), at(10, -170), at(10, 170)];
        const inside = (longitude: number) =>
            isPointInPolygon({ coordinate: at(5, longitude), polygon });

        expect([175, 180, -180, -175, 170].every(inside)).toBe(true);
        expect([0, 160, -160].some(inside)).toBe(false);
    });

    it("holds the pole a ring goes round", () => {
        const polygon = [at(80, 0), at(80, 120), at(80, -120)];
        const inside = (latitude: number, longitude: number) =>
            isPointInPolygon({
                coordinate: at(latitude, longitude),
                polygon,
            });

        expect(inside(90, 50)).toBe(true);
        expect(inside(85, -60)).toBe(true);
        expect(inside(85, 180)).toBe(true);
        expect(inside(70, 0)).toBe(false);
        expect(inside(-90, 0)).toBe(false);
    });

    it("counts a corner at a pole as an edge", () => {
        const polygon = [at(0, 0), at(0, 90), at(90, 0)];

        expect(isPointInPolygon({ coordinate: at(90, 33), polygon })).toBe(
            true,
        );
        expect(
            isPointInPolygon({ coordinate: at(90, 0), polygon: outline }),
        ).toBe(false);
    });

    it("takes several polygons", () => {
        const polygon = [[outline], [square(20, 5)]];

        expect(isPointInPolygon({ coordinate: at(2, 22), polygon })).toBe(true);
        expect(isPointInPolygon({ coordinate: at(2, 15), polygon })).toBe(
            false,
        );
        expect(isPointInPolygon({ coordinate: at(2, 2), polygon: [] })).toBe(
            false,
        );
        expect(isPointInPolygon({ coordinate: at(2, 2), polygon: [[]] })).toBe(
            false,
        );
    });

    it("keeps a hole round a pole closed along every meridian", () => {
        const cap = (latitude: number, start: number) =>
            [0, 90, 180, -90].map((step) => at(latitude, start + step));
        for (let turn = 0; turn <= 300; turn += 1) {
            // A first corner at 0, then at many decimal longitudes.
            const start = Math.round(((turn * 0.618034) % 1) * 3600) / 10;
            for (const sign of [1, -1]) {
                const polygon = [cap(60 * sign, start), cap(80 * sign, start)];
                const inside = (latitude: number, longitude: number) =>
                    isPointInPolygon({
                        coordinate: at(latitude * sign, longitude),
                        polygon,
                    });
                for (const step of [0, 90, 180, 270, 45.5]) {
                    expect(inside(85, start + step)).toBe(false);
                    expect(inside(70, start + step)).toBe(true);
                    expect(inside(80, start + step)).toBe(true);
                    expect(inside(50, start + step)).toBe(false);
                }
                expect(inside(90, start)).toBe(false);
            }
        }
    });

    it("skips an empty polygon wherever it is", () => {
        const coordinate = at(5, 5);

        expect(isPointInPolygon({ coordinate, polygon: [[], [outline]] })).toBe(
            true,
        );
        expect(isPointInPolygon({ coordinate, polygon: [[], []] })).toBe(false);
    });
});
