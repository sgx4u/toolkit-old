import { describe, expect, it } from "vitest";
import { getCorrelation } from "./get-correlation.js";

describe("getCorrelation", () => {
    it("returns 1 for a perfect positive line", () => {
        expect(
            getCorrelation({
                array: [
                    { x: 1, y: 2 },
                    { x: 2, y: 4 },
                    { x: 3, y: 6 },
                ],
                x: "x",
                y: "y",
            }),
        ).toBeCloseTo(1, 12);
    });

    it("returns -1 for a perfect negative line", () => {
        expect(
            getCorrelation({
                array: [
                    { x: 1, y: 6 },
                    { x: 2, y: 4 },
                    { x: 3, y: 2 },
                ],
                x: "x",
                y: "y",
            }),
        ).toBeCloseTo(-1, 12);
    });

    it("returns undefined for fewer than two items", () => {
        expect(getCorrelation({ array: [], x: "x", y: "y" })).toBeUndefined();
        expect(
            getCorrelation({
                array: [{ x: 1, y: 1 }],
                x: "x",
                y: "y",
            }),
        ).toBeUndefined();
    });

    it("returns undefined when either value has no spread", () => {
        expect(
            getCorrelation({
                array: [
                    { x: 1, y: 2 },
                    { x: 1, y: 3 },
                ],
                x: "x",
                y: "y",
            }),
        ).toBeUndefined();
        expect(
            getCorrelation({
                array: [
                    { x: 1, y: 2 },
                    { x: 2, y: 2 },
                ],
                x: "x",
                y: "y",
            }),
        ).toBeUndefined();
    });

    it("stays accurate for values that share a large offset", () => {
        expect(
            getCorrelation({
                array: [
                    { x: 1e9 + 1, y: 1e9 + 2 },
                    { x: 1e9 + 2, y: 1e9 + 4 },
                    { x: 1e9 + 3, y: 1e9 + 6 },
                ],
                x: "x",
                y: "y",
            }),
        ).toBeCloseTo(1, 12);
    });

    it("matches a two-pass formula on ordinary data", () => {
        const array = [
            { x: 1, y: 2 },
            { x: 2, y: 3 },
            { x: 4, y: 3 },
            { x: 5, y: 8 },
        ];
        const xs = array.map((item) => item.x);
        const ys = array.map((item) => item.y);
        const meanX = xs.reduce((sum, value) => sum + value, 0) / xs.length;
        const meanY = ys.reduce((sum, value) => sum + value, 0) / ys.length;
        let sumProducts = 0;
        let sumSquaredX = 0;
        let sumSquaredY = 0;
        for (let index = 0; index < array.length; index += 1) {
            const distanceX = (xs[index] as number) - meanX;
            const distanceY = (ys[index] as number) - meanY;
            sumProducts += distanceX * distanceY;
            sumSquaredX += distanceX * distanceX;
            sumSquaredY += distanceY * distanceY;
        }

        expect(getCorrelation({ array, x: "x", y: "y" })).toBeCloseTo(
            sumProducts / Math.sqrt(sumSquaredX * sumSquaredY),
            12,
        );
    });

    it("reads values through functions of item, index and array", () => {
        expect(
            getCorrelation({
                array: [1, 2, 3],
                x: (item) => item,
                y: (item) => item * 2,
            }),
        ).toBeCloseTo(1, 12);
    });

    it("does not mutate the input", () => {
        const array = [
            { x: 1, y: 2 },
            { x: 2, y: 3 },
        ];

        getCorrelation({ array, x: "x", y: "y" });

        expect(array).toEqual([
            { x: 1, y: 2 },
            { x: 2, y: 3 },
        ]);
    });
});
