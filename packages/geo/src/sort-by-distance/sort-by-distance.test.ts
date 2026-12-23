import { describe, expect, it } from "vitest";
import { sortByDistance } from "./sort-by-distance.js";

const items = [3, 1, -1, 2];
const getCoordinate = (longitude: number) => ({
    latitude: 0,
    longitude: 180 - Math.abs(longitude),
});
const coordinate = { latitude: 0, longitude: 180 };

describe("sortByDistance", () => {
    it("orders across the antimeridian and keeps ties in order", () => {
        const sorted = sortByDistance({ items, coordinate, getCoordinate });

        expect(sorted.map(({ item }) => item)).toEqual([1, -1, 2, 3]);
        expect(items).toEqual([3, 1, -1, 2]);
    });

    it("keeps only those within the radius, the edge included", () => {
        const two = sortByDistance({ items, coordinate, getCoordinate })[2]!;

        expect(
            sortByDistance({
                items,
                coordinate,
                getCoordinate,
                maximumDistance: two.distance,
            }),
        ).toHaveLength(3);
        expect(
            sortByDistance({
                items,
                coordinate,
                getCoordinate,
                maximumDistance: 0,
            }),
        ).toEqual([]);
    });

    it("refuses a bad radius", () => {
        expect(() =>
            sortByDistance({
                items,
                coordinate,
                getCoordinate,
                maximumDistance: Number.NaN,
            }),
        ).toThrow("sortByDistance: maximumDistance");
    });
});
