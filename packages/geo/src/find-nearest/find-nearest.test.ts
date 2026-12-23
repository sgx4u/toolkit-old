import { describe, expect, it } from "vitest";
import { findNearest } from "./find-nearest.js";

const shops = [
    { name: "west", at: { latitude: 0, longitude: 170 } },
    { name: "east", at: { latitude: 0, longitude: -179 } },
    { name: "pole", at: { latitude: 90, longitude: 0 } },
];
const getCoordinate = (shop: (typeof shops)[number]) => shop.at;

describe("findNearest", () => {
    it("looks across the antimeridian", () => {
        const found = findNearest({
            items: shops,
            coordinate: { latitude: 0, longitude: 179 },
            getCoordinate,
            unit: "kilometers",
        })!;

        expect(found.item).toBe(shops[1]);
        expect(found.distance).toBeCloseTo(222.39, 2);
    });

    it("finds a pole from near it", () => {
        expect(
            findNearest({
                items: shops,
                coordinate: { latitude: 89, longitude: 123 },
                getCoordinate,
            })!.item.name,
        ).toBe("pole");
    });

    it("gives undefined for no items", () => {
        expect(
            findNearest({
                items: [],
                coordinate: { latitude: 0, longitude: 0 },
                getCoordinate,
            }),
        ).toBeUndefined();
    });
});
