import { describe, expect, it } from "vitest";
import { convertUnit } from "../convert-unit/convert-unit.js";
import { splitUnit } from "./split-unit.js";

const feetAndInches = ["foot", "inch"] as const;

describe("splitUnit", () => {
    it("writes a height in feet and inches, carrying the rounding", () => {
        const height = {
            value: 182.6,
            from: "centimeter",
            into: feetAndInches,
        } as const;

        expect(splitUnit(height)).toEqual([
            { unit: "foot", value: 6 },
            { unit: "inch", value: 0 },
        ]);
        expect(splitUnit({ ...height, fractionDigits: 1 })).toEqual([
            { unit: "foot", value: 5 },
            { unit: "inch", value: 11.9 },
        ]);
    });

    it("writes a weight in stone and pounds", () => {
        expect(
            splitUnit({
                value: 80,
                from: "kilogram",
                into: ["stone", "pound"],
            }),
        ).toEqual([
            { unit: "stone", value: 12 },
            { unit: "pound", value: 8 },
        ]);
    });

    it("lists the largest unit first and counts a unit once", () => {
        expect(
            splitUnit({
                value: 1,
                from: "mile",
                into: ["foot", "yard", "foot"],
            }),
        ).toEqual([
            { unit: "yard", value: 1760 },
            { unit: "foot", value: 0 },
        ]);
    });

    it("splits into three units and into one", () => {
        expect(
            splitUnit({
                value: 5000,
                from: "foot",
                into: ["mile", "yard", "foot"],
            }),
        ).toEqual([
            { unit: "mile", value: 0 },
            { unit: "yard", value: 1666 },
            { unit: "foot", value: 2 },
        ]);
        expect(
            splitUnit({
                value: 100,
                from: "kilometer",
                into: ["mile"],
                fractionDigits: 2,
            }),
        ).toEqual([{ unit: "mile", value: 62.14 }]);
    });

    it("keeps one sign over the parts and never gives -0", () => {
        const parts = splitUnit({
            value: -30,
            from: "centimeter",
            into: feetAndInches,
        });

        expect(parts).toEqual([
            { unit: "foot", value: -1 },
            { unit: "inch", value: 0 },
        ]);
        expect(Object.is(parts![1]!.value, 0)).toBe(true);
    });

    it("adds back up to the measure within the rounding", () => {
        let seed = 7;
        for (let turn = 0; turn < 500; turn += 1) {
            seed = (seed * 48_271) % 2_147_483_647;
            const value = (seed % 10_000_000) / 100 - 50_000;
            const parts = splitUnit({
                value,
                from: "meter",
                into: ["mile", "foot", "inch"],
                fractionDigits: 3,
            })!;
            const inches =
                parts[0]!.value * 63_360 +
                parts[1]!.value * 12 +
                parts[2]!.value;
            const exact = convertUnit({ value, from: "meter", to: "inch" })!;

            expect(Math.abs(inches - exact)).toBeLessThanOrEqual(0.000_501);
            expect(Math.abs(parts[1]!.value)).toBeLessThan(5280);
            expect(Math.abs(parts[2]!.value)).toBeLessThan(12);
        }
    });

    it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_VALUE])(
        "has no answer for %s",
        (value) => {
            expect(
                splitUnit({ value, from: "mile", into: ["inch"] }),
            ).toBeUndefined();
        },
    );

    it.each([-1, 0.5, 401, Number.NaN])(
        "has no answer for %s fraction digits",
        (fractionDigits) => {
            expect(
                splitUnit({
                    value: 1,
                    from: "foot",
                    into: ["inch"],
                    fractionDigits,
                }),
            ).toBeUndefined();
        },
    );

    it("has no answer without a unit, across kinds or for temperature", () => {
        expect(splitUnit({ value: 1, from: "foot", into: [] })).toBeUndefined();
        expect(
            // @ts-expect-error A mass is not a length.
            splitUnit({ value: 1, from: "foot", into: ["pound"] }),
        ).toBeUndefined();
        expect(
            // @ts-expect-error The units of `into` are of one kind.
            splitUnit({ value: 1, from: "foot", into: ["inch", "pound"] }),
        ).toBeUndefined();
        expect(
            // @ts-expect-error Temperatures do not add up.
            splitUnit({ value: 1, from: "celsius", into: ["kelvin"] }),
        ).toBeUndefined();
    });
});
