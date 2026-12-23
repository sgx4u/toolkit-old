import { describe, expect, it } from "vitest";
import { fromGeoJsonGeometry } from "../from-geo-json-geometry/from-geo-json-geometry.js";
import { toGeoJsonPolygon } from "./to-geo-json-polygon.js";

const at = (latitude: number, longitude: number) => ({ latitude, longitude });
const clockwise = [at(0, 0), at(4, 0), at(4, 4), at(0, 4)];
const hole = [at(1, 1), at(1, 2), at(2, 2), at(2, 1)];

describe("toGeoJsonPolygon", () => {
    it("closes the rings and turns them as RFC 7946 asks", () => {
        expect(toGeoJsonPolygon([clockwise, hole])).toEqual({
            type: "Polygon",
            coordinates: [
                [
                    [0, 0],
                    [4, 0],
                    [4, 4],
                    [0, 4],
                    [0, 0],
                ],
                [
                    [1, 1],
                    [1, 2],
                    [2, 2],
                    [2, 1],
                    [1, 1],
                ],
            ],
        });
        expect(clockwise).toHaveLength(4);
    });

    it("turns a ring across the antimeridian the right way", () => {
        const ring = [at(0, 170), at(0, -170), at(10, -170), at(10, 170)];

        expect(toGeoJsonPolygon(ring).coordinates[0]![1]).toEqual([-170, 0]);
        expect(
            toGeoJsonPolygon([...ring].reverse()).coordinates[0]![1],
        ).toEqual([170, 0]);
    });

    it("turns a ring round a pole eastward in the north", () => {
        const ring = [at(80, 0), at(80, -120), at(80, 120)];

        expect(toGeoJsonPolygon(ring).coordinates[0]![1]).toEqual([120, 80]);
    });

    it("writes several polygons and reads back", () => {
        const written = toGeoJsonPolygon([[clockwise], [hole]]);

        expect(written.type).toBe("MultiPolygon");
        expect(fromGeoJsonGeometry(written)!.type).toBe("MultiPolygon");
        expect(toGeoJsonPolygon(clockwise).type).toBe("Polygon");
    });

    it.each([[[]], [[[]]], [[[[]]]], [[at(0, 0), at(1, 1), at(0, 0)]]])(
        "refuses %o",
        (polygon) => {
            expect(() => toGeoJsonPolygon(polygon)).toThrow(
                "toGeoJsonPolygon: polygon must be",
            );
        },
    );

    it.each([[[[], [clockwise]]], [[[], []]]])(
        "says that a ring is missing in %j",
        (polygon) => {
            expect(() => toGeoJsonPolygon(polygon)).toThrow(
                "at least one ring of corners",
            );
        },
    );
});
