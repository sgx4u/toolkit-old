import { describe, expect, it } from "vitest";
import { readOklabColor } from "./read-oklab.util.js";

describe("readOklabColor", () => {
    it("keeps the values of oklch() and oklab() outside sRGB", () => {
        const wide = readOklabColor(" OKLCH(70% 100% 0.5turn / 50%) ")!;
        expect(wide.lightness).toBeCloseTo(0.7, 10);
        expect(wide.a).toBeCloseTo(-0.4, 10);
        expect(wide.alpha).toBe(0.5);
        expect(readOklabColor("oklab(0.5 -100% 0.5)")).toMatchObject({
            lightness: 0.5,
            a: -0.4,
            b: 0.5,
        });
    });

    it.each(["90deg", "100grad", "1.5707963267948966rad", "0.25turn", "450"])(
        "reads the hue %s as a quarter turn",
        (hue) => {
            const color = readOklabColor(`oklch(0.5 0.1 ${hue})`)!;
            expect(color.a).toBeCloseTo(0, 10);
            expect(color.b).toBeCloseTo(0.1, 10);
        },
    );

    it("gives undefined for what parseColor cannot read", () => {
        expect(readOklabColor("oklch(0.5, 0.1, 10)")).toBeUndefined();
        expect(readOklabColor("nope")).toBeUndefined();
    });
});
