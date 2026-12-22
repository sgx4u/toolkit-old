import { describe, expect, it } from "vitest";
import { getContrastRatio } from "../get-contrast-ratio/get-contrast-ratio.js";
import { blendColors } from "./blend-colors.js";

describe("blendColors", () => {
    it("mixes each channel by the alpha of the foreground, without rounding", () => {
        expect(
            blendColors({
                foreground: "rgb(0 0 0 / 50%)",
                background: "white",
            }),
        ).toEqual({ red: 127.5, green: 127.5, blue: 127.5, alpha: 1 });
        expect(
            blendColors({
                foreground: { red: 200, green: 100, blue: 0, alpha: 0.25 },
                background: { red: 0, green: 100, blue: 200 },
            }),
        ).toEqual({ red: 50, green: 100, blue: 150, alpha: 1 });
    });

    it("returns a solid foreground, and the background under a fully see-through one", () => {
        const background = "#336699";

        expect(blendColors({ foreground: "red", background })).toEqual({
            red: 255,
            green: 0,
            blue: 0,
            alpha: 1,
        });
        expect(blendColors({ foreground: "transparent", background })).toEqual({
            red: 51,
            green: 102,
            blue: 153,
            alpha: 1,
        });
    });

    it("gives a background that the contrast functions accept", () => {
        const surface = { foreground: "#ffffff1a", background: "#111827" };
        const text = "#9ca3af";
        expect(
            getContrastRatio({
                foreground: text,
                background: surface.foreground,
            }),
        ).toBeUndefined();

        const card = blendColors(surface)!;

        expect(
            getContrastRatio({ foreground: text, background: card }),
        ).toBeCloseTo(5.240682, 5);
    });

    it("measures a see-through text the same before and after the blend", () => {
        const pair = {
            foreground: "rgb(20 40 60 / 70%)",
            background: "#eeeeee",
        };

        expect(
            getContrastRatio({ ...pair, foreground: blendColors(pair)! }),
        ).toBe(getContrastRatio(pair));
    });

    it.each([
        { foreground: "notacolor", background: "white" },
        { foreground: "red", background: "notacolor" },
        { foreground: "red", background: "rgb(0 0 0 / 50%)" },
    ])("returns undefined for $foreground on $background", (pair) => {
        expect(blendColors(pair)).toBeUndefined();
    });
});
