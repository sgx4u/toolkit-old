import { describe, expect, it } from "vitest";
import { getPointAlongPath } from "./get-point-along-path.js";

const degree = 111195.0802335329;
const path = [
    { latitude: 0, longitude: 179 },
    { latitude: 0, longitude: 179 },
    { latitude: 0, longitude: -179 },
    { latitude: 1, longitude: -179 },
];

describe("getPointAlongPath", () => {
    it("walks over the antimeridian and turns north", () => {
        const east = getPointAlongPath({ path, distance: degree * 1.5 })!;

        expect(east.coordinate.longitude).toBeCloseTo(-179.5, 9);
        expect(east.bearing).toBeCloseTo(90, 9);

        const north = getPointAlongPath({ path, distance: degree * 2.5 })!;

        expect(north.coordinate.latitude).toBeCloseTo(0.5, 9);
        expect(north.bearing).toBeCloseTo(0, 9);
    });

    it("holds to the ends", () => {
        expect(getPointAlongPath({ path, distance: -5 })).toEqual(
            getPointAlongPath({ path, distance: 0 }),
        );

        const end = getPointAlongPath({
            path,
            distance: Number.POSITIVE_INFINITY,
        })!;

        expect(end.coordinate).toEqual(path[3]);
        expect(end.bearing).toBeCloseTo(0, 9);
    });

    it("goes over a pole", () => {
        const over = getPointAlongPath({
            path: [
                { latitude: 89, longitude: 0 },
                { latitude: 89, longitude: 180 },
            ],
            distance: degree * 1.5,
        })!;

        expect(over.coordinate.latitude).toBeCloseTo(89.5, 9);
        expect(Math.abs(over.coordinate.longitude)).toBeCloseTo(180, 9);
        expect(over.bearing).toBeCloseTo(180, 6);
    });

    it("answers for an empty path and a path that does not move", () => {
        expect(getPointAlongPath({ path: [], distance: 1 })).toBeUndefined();
        expect(
            getPointAlongPath({ path: path.slice(0, 2), distance: 10 }),
        ).toEqual({ coordinate: path[0], bearing: 0 });
    });

    it("refuses a distance that is not a number", () => {
        expect(() => getPointAlongPath({ path, distance: Number.NaN })).toThrow(
            "getPointAlongPath: distance",
        );
    });
});
