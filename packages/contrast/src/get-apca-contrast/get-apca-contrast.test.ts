import { describe, expect, it } from "vitest";

import { getApcaContrast } from "./get-apca-contrast.js";

describe("getApcaContrast", () => {
    it("matches the published APCA 0.0.98G-4g reference pairs", () => {
        const references: ReadonlyArray<readonly [string, string, number]> = [
            ["#888", "#fff", 63.056469930209424],
            ["#fff", "#888", -68.54146436644962],
            ["#000", "#aaa", 58.146262578561334],
            ["#aaa", "#000", -56.24113336839742],
            ["#112233", "#ddeeff", 91.66830811481631],
            ["#ddeeff", "#112233", -93.06770049484275],
            ["#112233", "#444", 8.32326136957393],
            ["#444", "#112233", -7.526878460278154],
        ];
        for (const [foreground, background, expected] of references) {
            expect(getApcaContrast({ foreground, background })).toBeCloseTo(
                expected,
                10,
            );
        }
    });

    it("is signed, and the order of the two colors matters", () => {
        const darkOnLight = getApcaContrast({
            foreground: "black",
            background: "white",
        });
        const lightOnDark = getApcaContrast({
            foreground: "white",
            background: "black",
        });

        expect(darkOnLight).toBeCloseTo(106.04067321268862, 10);
        expect(lightOnDark).toBeCloseTo(-107.88473318309848, 10);
        expect(darkOnLight).not.toBe(lightOnDark);
    });

    it("gives 0 for a color on itself", () => {
        expect(
            getApcaContrast({ foreground: "#777777", background: "#777777" }),
        ).toBe(0);
        const color = { red: 12, green: 34, blue: 56, alpha: 1 };

        expect(getApcaContrast({ foreground: color, background: color })).toBe(
            0,
        );
    });

    it("clips a pair whose contrast is too low to 0", () => {
        expect(
            getApcaContrast({ foreground: "#777", background: "#787" }),
        ).toBe(0);
        expect(
            getApcaContrast({ foreground: "#123", background: "#234" }),
        ).toBe(0);
    });

    it("soft-clamps near-black colors", () => {
        expect(
            getApcaContrast({ foreground: "#000", background: "#111" }),
        ).toBe(0);
        expect(
            getApcaContrast({ foreground: "#010101", background: "#000" }),
        ).toBe(0);
        expect(
            getApcaContrast({ foreground: "#000000", background: "#aaaaaa" }),
        ).toBeCloseTo(58.146262578561334, 10);
    });

    it("does not round the result", () => {
        const contrast = getApcaContrast({
            foreground: "#888",
            background: "#fff",
        });

        expect(contrast).toBeCloseTo(63.056469930209424, 10);
        expect(contrast).not.toBe(Math.round(contrast!));
    });

    it("reads color objects and mixes them with strings", () => {
        expect(
            getApcaContrast({
                foreground: { red: 0, green: 0, blue: 0, alpha: 1 },
                background: "#fff",
            }),
        ).toBeCloseTo(106.04067321268862, 10);
    });

    it("treats a missing alpha as opaque", () => {
        expect(
            getApcaContrast({
                foreground: { red: 0, green: 0, blue: 0 },
                background: { red: 255, green: 255, blue: 255 },
            }),
        ).toBeCloseTo(106.04067321268862, 10);
    });

    it("reads an oklch color", () => {
        expect(
            getApcaContrast({
                foreground: "oklch(0 0 0)",
                background: "oklch(1 0 0)",
            }),
        ).toBeCloseTo(106.04, 1);
    });

    it("blends a see-through foreground over the background first", () => {
        const blended = getApcaContrast({
            foreground: { red: 255, green: 127.5, blue: 127.5 },
            background: "white",
        });

        expect(
            getApcaContrast({
                foreground: "rgba(255, 0, 0, 0.5)",
                background: "white",
            }),
        ).toBeCloseTo(blended!, 10);
        expect(
            getApcaContrast({
                foreground: "rgba(0, 0, 0, 0)",
                background: "#336699",
            }),
        ).toBe(0);
    });

    it("gives undefined when the background is not fully opaque", () => {
        expect(
            getApcaContrast({ foreground: "black", background: "#ffffff80" }),
        ).toBeUndefined();
        expect(
            getApcaContrast({
                foreground: "black",
                background: { red: 255, green: 255, blue: 255, alpha: 0.99 },
            }),
        ).toBeUndefined();
        expect(
            getApcaContrast({
                foreground: "black",
                background: "transparent",
            }),
        ).toBeUndefined();
    });

    it("gives undefined when a string is not a color", () => {
        expect(
            getApcaContrast({ foreground: "nope", background: "white" }),
        ).toBeUndefined();
        expect(
            getApcaContrast({ foreground: "black", background: "nope" }),
        ).toBeUndefined();
        expect(
            getApcaContrast({
                foreground: `${"x".repeat(10_000)}`,
                background: "white",
            }),
        ).toBeUndefined();
    });

    it("does not change the colors", () => {
        const foreground = Object.freeze({
            red: 0,
            green: 0,
            blue: 0,
            alpha: 0.4,
        });
        const background = Object.freeze({
            red: 255,
            green: 255,
            blue: 255,
            alpha: 1,
        });

        expect(() => getApcaContrast({ foreground, background })).not.toThrow();
        expect(foreground).toEqual({ red: 0, green: 0, blue: 0, alpha: 0.4 });
        expect(background).toEqual({
            red: 255,
            green: 255,
            blue: 255,
            alpha: 1,
        });
    });
});
