import { describe, expect, it } from "vitest";
import { getNearestOnSegment, getVectorAngle } from "./segment.util.js";
import { toVector } from "./sphere.util.js";

const at = (latitude: number, longitude: number) =>
    toVector({ latitude, longitude });

describe("getNearestOnSegment", () => {
    const segment = { start: at(0, 179), end: at(0, -179) };

    it("finds a point between the ends over the antimeridian", () => {
        const found = getNearestOnSegment(at(1, 180), segment);

        expect(found.place).toBe("between");
        expect(found.angle).toBeCloseTo(Math.PI / 180, 12);
    });

    it("stops at the ends", () => {
        expect(getNearestOnSegment(at(0, 170), segment).place).toBe("start");
        expect(getNearestOnSegment(at(0, -170), segment).place).toBe("end");
    });

    it("takes an end of an empty segment and of the pole of the circle", () => {
        const same = { start: at(1, 1), end: at(1, 1) };

        expect(getNearestOnSegment(at(2, 2), same).place).toBe("start");
        expect(getNearestOnSegment(at(90, 0), segment).place).toBe("start");
    });

    it("measures tiny and wide angles", () => {
        expect(getVectorAngle(at(0, 0), at(0, 1e-7))).toBeCloseTo(
            (1e-7 * Math.PI) / 180,
            18,
        );
        expect(getVectorAngle(at(0, 0), at(0, 180))).toBeCloseTo(Math.PI, 12);
    });
});
