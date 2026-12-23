import { describe, expect, it } from "vitest";
import { getCenter } from "./get-center.js";

describe("getCenter", () => {
    it("is right across the antimeridian", () => {
        const center = getCenter([
            { latitude: 0, longitude: 179 },
            { latitude: 0, longitude: -177 },
        ])!;

        expect(center.longitude).toBeCloseTo(-179, 9);
    });

    it("is the pole for places all round it", () => {
        const center = getCenter(
            [0, 90, 180, -90].map((longitude) => ({
                latitude: 80,
                longitude,
            })),
        )!;

        expect(center.latitude).toBeCloseTo(90, 9);
    });

    it("gives undefined for none and for places that cancel out", () => {
        expect(getCenter([])).toBeUndefined();
        expect(
            getCenter([
                { latitude: 90, longitude: 0 },
                { latitude: -90, longitude: 0 },
            ]),
        ).toBeUndefined();
    });
});
