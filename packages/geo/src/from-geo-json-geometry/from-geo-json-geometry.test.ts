import { describe, expect, it } from "vitest";
import { isPointInPolygon } from "../is-point-in-polygon/is-point-in-polygon.js";
import { fromGeoJsonGeometry } from "./from-geo-json-geometry.js";

const ring = [
    [0, 0],
    [10, 0, 15],
    [10, 10],
    [0, 10],
    [0, 0],
];

describe("fromGeoJsonGeometry", () => {
    it("reads a line and leaves altitudes out", () => {
        expect(
            fromGeoJsonGeometry({
                type: "LineString",
                coordinates: [
                    [-180, -90],
                    [180, 90, 1],
                ],
            }),
        ).toEqual({
            type: "LineString",
            coordinates: [
                { latitude: -90, longitude: -180 },
                { latitude: 90, longitude: 180 },
            ],
        });
    });

    it.each([
        { type: "Polygon", coordinates: [ring] },
        { type: "MultiPolygon", coordinates: [[ring]] },
    ])("reads a $type that isPointInPolygon takes", (geometry) => {
        const shape = fromGeoJsonGeometry(geometry)!;
        if (shape.type !== "Polygon" && shape.type !== "MultiPolygon") {
            throw new Error("not a polygon");
        }

        expect(
            isPointInPolygon({
                coordinate: { latitude: 5, longitude: 5 },
                polygon: shape.coordinates,
            }),
        ).toBe(true);
    });

    it.each([
        undefined,
        null,
        "Point",
        {},
        { type: "Point" },
        { type: "Point", coordinates: [181, 0] },
        { type: "Point", coordinates: [0, 91] },
        { type: "Point", coordinates: ["0", "0"] },
        { type: "LineString", coordinates: [[0, 0]] },
        { type: "Polygon", coordinates: [] },
        { type: "Polygon", coordinates: [[[0, 0]]] },
        { type: "MultiPolygon", coordinates: [ring] },
        { type: "MultiPoint", coordinates: [[0, 0]] },
    ])("gives undefined for %o", (geometry) => {
        expect(fromGeoJsonGeometry(geometry)).toBeUndefined();
    });

    it("reads an empty MultiPolygon", () => {
        expect(
            fromGeoJsonGeometry({ type: "MultiPolygon", coordinates: [] }),
        ).toEqual({ type: "MultiPolygon", coordinates: [] });
    });
});
