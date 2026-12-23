import { describe, expect, it } from "vitest";
import { formatColor } from "../format-color/format-color.js";
import type { ColorInputType } from "../types/color.type.js";
import { convertColor } from "../convert-color/convert-color.js";
import { findConfusableColors } from "../find-confusable-colors/find-confusable-colors.js";
import { createCategoricalPalette } from "./create-categorical-palette.js";

describe("createCategoricalPalette", () => {
    it("makes different colors of equal lightness", () => {
        const palette = createCategoricalPalette({ count: 8 })!;
        expect(new Set(palette.map(hex)).size).toBe(8);
        for (const color of palette) {
            const { lightness } = convertColor({ color, space: "oklch" })!;
            expect(Math.abs(lightness - 0.65)).toBeLessThan(0.03);
        }
        expect(
            findConfusableColors({ colors: palette, visions: ["normal"] }),
        ).toEqual([]);
    });

    it("keeps the first colors when the palette grows", () => {
        expect(createCategoricalPalette({ count: 8 })!.slice(0, 3)).toEqual(
            createCategoricalPalette({ count: 3 }),
        );
        expect(createCategoricalPalette({ count: 3 })!.map(hex)).toEqual([
            "#3a93e6",
            "#db665a",
            "#00ab78",
        ]);
    });

    it("takes the lightness, chroma and first hue", () => {
        const [first] = createCategoricalPalette({
            count: 1,
            lightness: 0.5,
            chroma: -1,
            hue: 100,
        })!;
        expect(first!.red).toBeCloseTo(first!.blue, 4);
    });

    it("gives undefined when there is no answer", () => {
        expect(createCategoricalPalette({ count: 0 })).toEqual([]);
        expect(createCategoricalPalette({ count: -1 })).toBeUndefined();
        expect(createCategoricalPalette({ count: 1e9 })).toBeUndefined();
        expect(
            createCategoricalPalette({ count: 2, hue: Number.NaN }),
        ).toBeUndefined();
    });
});

function hex(color: ColorInputType | undefined): string | undefined {
    return color === undefined
        ? undefined
        : formatColor({ color, format: "hex" });
}
